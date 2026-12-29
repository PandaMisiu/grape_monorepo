package org.mb.server_service.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.mb.server_service.exceptions.NoPermissionException;
import org.mb.server_service.model.Member;
import org.mb.server_service.model.ServerRole;
import org.mb.server_service.model.util.PermissionType;
import org.mb.server_service.repository.ServerRoleRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.util.Arrays;
import java.util.List;
import java.util.function.Supplier;

@Service
@RequiredArgsConstructor
@Slf4j
public class PermissionService {

    private final MembersService membersService;
    private final ServerService serverService;
    private final ServerRoleRepository roleRepository;
    private final BanService banService;


    public <T> Mono<T> requirePermission(String userID, String serverID, PermissionType permission, Supplier<Mono<T>> action) {
        return hasPermission(userID, serverID, permission)
                .flatMap(has -> {
                    if (!has) {
                        return Mono.error(new NoPermissionException("No permission: " + permission));
                    }
                    return action.get();
                });
    }

    private Mono<Boolean> hasPermission(String userID, String serverID, PermissionType permission) {
        log.info("Checking permission {} for user {} in server {}", permission, userID, serverID);

        return serverService.fetchServerOrThrow(serverID)
                .flatMap(server -> {
                    if (server.getOwnerID().equals(userID)) {
                        return Mono.just(true);
                    }

                    return membersService.fetchMemberByUserIDAndServerIDOrThrow(userID, serverID)
                            .flatMapMany(member -> roleRepository.findAllById(member.getRoles()))
                            .flatMap(role -> Flux.fromIterable(role.getPermissions()))
                            .any(p -> p == permission || p == PermissionType.ADMIN);
                });
    }

    public Mono<Void> canDoOwnerStuff(String userID, String serverID){
        return isOwner(userID,serverID)
                .flatMap(yes-> {
                    if (yes) {
                        return Mono.empty();
                    }
                    return Mono.error(new NoPermissionException("Only owner can assign admin permission"));
                });
    }

    public Mono<Void> canAccessServerData(String userID, String serverID) {
        return membersService.fetchMemberByUserIDAndServerIDOrThrow(userID, serverID).then();
    }

    public Mono<Void> canUserJoinServer(String userID, String serverID) {
        return banService.isUserBanned(userID, serverID)
                .flatMap(isBanned -> {
                    if (isBanned) {
                        return Mono.error(new ResponseStatusException(HttpStatus.FORBIDDEN, "User is banned from this server"));
                    } else {
                        return Mono.empty();
                    }
                });
    }

    public Mono<Void> canDeleteServer(String userID, String serverID){
        return isOwner(userID,serverID)
                .flatMap(yes -> {
                            if (!yes) {
                                return Mono.error(new NoPermissionException("Only owner can delete server"));
                            }
                            return Mono.empty();
                        });
    }

    // checks if user is owner - true = cannot leave
    public Mono<Void> canLeaveServer(String userID, String serverID){
        return isOwner(userID,serverID)
                .flatMap(yes-> {
                    if (yes) {
                        return Mono.error(new NoPermissionException("Owner cannot leave server"));
                    }
                    return Mono.empty();
                });
    }

    private Mono<Boolean> isOwner(String userID, String serverID){
        return serverService.fetchServerOrThrow(serverID)
                .flatMap(server -> {
                    if (server.getOwnerID().equals(userID)) {
                        return Mono.just(true);
                    }
                    return Mono.just(false);
                });
    }

    private Mono<Boolean> isAdmin(String userID, String serverID){
        return membersService.fetchMemberByUserIDAndServerIDOrThrow(userID,serverID)
                .flatMap(member->roleRepository.findAllById(member.getRoles())
                .any(role -> role.getPermissions().contains(PermissionType.ADMIN)));
    }

    private Mono<Boolean> isAdmin(Member member) {
        return roleRepository.findAllById(member.getRoles())
                .any(role -> role.getPermissions().contains(PermissionType.ADMIN));
    }


    public Mono<Void> canManageRole(String actorID, String serverID, String targetRoleID) {
        Mono<Boolean> isAdmin = isAdmin(actorID, serverID);
        Mono<Boolean> isOwner = isOwner(actorID, serverID);

        return Mono.zip(isAdmin, isOwner)
                .flatMap(tuple -> {
                    if (tuple.getT1() || tuple.getT2()) {
                        return Mono.empty();
                    }

                    return roleRepository.findById(targetRoleID)
                            .switchIfEmpty(Mono.error(new ResponseStatusException(HttpStatus.NOT_FOUND, "Role not found")))
                            .flatMap(role -> isActorRoleStrongerThanTarget(actorID, serverID, role)
                                    .flatMap(can -> can
                                            ? Mono.empty()
                                            : Mono.error(new NoPermissionException("Cannot manage role with higher rank"))));
                });
    }


    private Mono<Boolean> isActorRoleStrongerThanTarget(String actorID, String serverID,ServerRole targetRole) {
        return membersService.fetchMemberByUserIDAndServerIDOrThrow(actorID,serverID)
                .flatMap(member -> roleRepository.findAllById(member.getRoles())
                                .map(ServerRole::getPosition)
                                .collectList()
                                .map(positions -> positions.stream().min(Integer::compareTo).orElse(9999) < targetRole.getPosition())
                );
    }

    public Mono<Void> canManageMember(String actorID, String targetID, String serverID) {
        return serverService.fetchServerOrThrow(serverID)
                .flatMap(server -> {
                    if(server.getOwnerID().equals(actorID)){
                        return Mono.empty();
                    } else if(actorID.equals(targetID)){
                        return Mono.empty();
                    } else if(server.getOwnerID().equals(targetID)){
                        return Mono.error(new NoPermissionException("Cannot manage server owner"));
                    }
                    Mono<Member> actor = membersService.fetchMemberByUserIDAndServerIDOrThrow(actorID,serverID);
                    Mono<Member> target = membersService.fetchMemberByUserIDAndServerIDOrThrow(targetID,serverID);


                    return actor.flatMap(actorMember ->
                            isAdmin(actorMember)
                                    .flatMap(hasAdmin -> {
                                        if (hasAdmin) {
                                            return Mono.empty();
                                        }
                                        return target.flatMap(targetMember ->
                                                isHigherInHierarchy(actorMember, targetMember)
                                                        .flatMap(canManage -> {
                                                            if (!canManage) {
                                                                return Mono.error(new NoPermissionException("Cannot manage member with higher rank"));
                                                            } else {
                                                                return Mono.empty();
                                                            }
                                                        }));
                                    }));
                });
    }




    private Mono<Boolean> isHigherInHierarchy(Member actor, Member target) {
        return Mono.defer(() -> {
            Mono<Integer> actorMax = roleRepository.findAllById(actor.getRoles())
                    .map(ServerRole::getPosition)
                    .collectList()
                    .map(positions -> positions.stream().min(Integer::compareTo).orElse(9999));

            Mono<Integer> targetMax = roleRepository.findAllById(target.getRoles())
                    .map(ServerRole::getPosition)
                    .collectList()
                    .map(positions -> positions.stream().min(Integer::compareTo).orElse(9999));

            return Mono.zip(actorMax, targetMax)
                    .map(tuple -> tuple.getT1() < tuple.getT2());
        });
    }

    public Mono<List<PermissionType>> giveUserAllPermissions(){
        return Mono.just(Arrays.asList(PermissionType.values()));
    }

    public Mono<List<PermissionType>> getUserPermissions(String userID, String serverID){
        return isOwner(userID,serverID)
                .flatMap(owner -> {
                    if(owner) return giveUserAllPermissions();
                    return fetchPermissionsForUser(userID,serverID);
                });
    }

    public Mono<List<PermissionType>> fetchPermissionsForUser(String userID, String serverID){
        return membersService.fetchMemberByUserIDAndServerIDOrThrow(userID,serverID)
                .flatMapMany(member->roleRepository.findAllById(member.getRoles()))
                .flatMap(role->Flux.fromIterable(role.getPermissions()))
                .distinct()
                .collectList();
    }

}
