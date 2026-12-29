package org.mb.userservice.service;

import lombok.RequiredArgsConstructor;
import org.mb.userservice.dto.FriendshipDTO;
import org.mb.userservice.model.Friendship;
import org.mb.userservice.model.UserModel;
import org.mb.userservice.repository.FriendshipRepository;
import org.mb.userservice.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import reactor.core.publisher.Mono;

import java.util.List;
import java.util.NoSuchElementException;

@Service
@RequiredArgsConstructor
public class FriendsService {
    private final FriendshipRepository friendshipRepository;
    private final UserService userService;


    public Mono<Friendship> findFriendshipOrThrow(String friendshipID){
        return friendshipRepository.findById(friendshipID)
                .switchIfEmpty(Mono.error(new ResponseStatusException(HttpStatus.NOT_FOUND,"Friendship not found")));
    }

    public Mono<List<FriendshipDTO>> fetchUserFriendList(String userID) {
        return friendshipRepository.findAllByUserID1OrUserID2(userID, userID)
                .collectList()
                .map(friendships ->
                    friendships.stream()
                        .map(friendship -> FriendshipDTO.builder()
                                .friendshipID(friendship.getFriendshipID())
                                .user1ID(friendship.getUserID1())
                                .user2ID(friendship.getUserID2())
                                .build())
                        .toList()
                );
    }


    public Mono<FriendshipDTO> removeFriend(String friendShipID){
        return findFriendshipOrThrow(friendShipID)
                .flatMap(friendship -> {
                    String user1ID = friendship.getUserID1();
                    String user2ID = friendship.getUserID2();
                    return friendshipRepository.delete(friendship)
                            .thenReturn(FriendshipDTO.builder()
                                    .friendshipID(friendShipID)
                                    .user1ID(user1ID)
                                    .user2ID(user2ID)
                                    .build());

                });
    }

//    public Mono<List<String>> getFriendIDs(String userID){
//        List<Friendship> friendships = friendshipRepository.findAllByUserID1OrUserID2(userID,userID);
//
//        return friendships.stream().map((friendship)-> {
//            String friendID1 = friendship.getUserID1();
//            String friendID2 = friendship.getUserID1();
//
//            return friendID1.equals(userID) ? friendID2 : friendID1;
//        }).toList();
//    }

    public Mono<String> fetchFriendshipID(String userID1, String userID2){
        return friendshipRepository.findFriendship(userID1,userID2)
                .switchIfEmpty(Mono.error(new ResponseStatusException(HttpStatus.NOT_FOUND,"Friendship not found")))
                .map(Friendship::getFriendshipID);
    }

}
