package org.mb.server_service.service;

import lombok.RequiredArgsConstructor;
import org.mb.server_service.dto.AssignTakeRoleDTO;
import org.mb.server_service.dto.RoleReorderDTO;
import org.mb.server_service.dto.ServerRoleDTO;
import org.mb.server_service.model.ServerRole;
import org.mb.server_service.model.util.PermissionType;
import org.mb.server_service.repository.MemberRepository;
import org.mb.server_service.repository.ServerRoleRepository;
import org.mb.server_service.util.IDGenerator;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import reactor.core.publisher.Mono;

import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;
import java.util.Set;
import java.util.stream.Collectors;


@Service
@RequiredArgsConstructor
public class RoleService {

    private final IDGenerator generator;
    private final ServerRoleRepository serverRoleRepository;
    private final MembersService membersService;
    private final PermissionService permissionService;
    private final MemberRepository memberRepository;

    public Mono<ServerRole> fetchServerRoleOrThrow(String roleID){
        return serverRoleRepository.findById(roleID)
                .switchIfEmpty(Mono.error(new ResponseStatusException(HttpStatus.NOT_FOUND,"Role not found")));
    }

    private Mono<ServerRoleDTO> mapServerRoleToDTO(ServerRole role){
        return Mono.just(ServerRoleDTO.builder()
                .roleID(role.getRoleID())
                .roleName(role.getRoleName())
                .serverID(role.getServerID())
                .position(role.getPosition())
                .permissions(role.getPermissions())
                .build());
    }

    public Mono<List<ServerRoleDTO>> fetchAllServerRoles(String serverID){
        return serverRoleRepository.findAllByServerID(serverID)
                .flatMap(this::mapServerRoleToDTO)
                .collectList();
    }

    private Mono<Void> checkIfRoleNameExists(String serverID, String roleName, String currentRoleID) {
        return serverRoleRepository.findByServerIDAndRoleName(serverID, roleName)
                .flatMap(role -> {
                    if (currentRoleID != null && currentRoleID.equals(role.getRoleID())) {
                        return Mono.empty();
                    }
                    return Mono.error(new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "Role name already exists on this server"
                    ));
                });
    }

    public Mono<ServerRoleDTO> createRole(String serverID, String userID, String roleName, Set<PermissionType> permissions) {
        return checkIfUserTryToAddAdminPermission(userID,serverID,permissions).then(
                checkIfRoleNameExists(serverID, roleName,null)
                .then(
                        Mono.zip(
                                generator.generateUniqueServerRoleID(),
                                serverRoleRepository.findMaxPositionByServerID(serverID).defaultIfEmpty(0)
                        )
                        .flatMap(tuple -> {
                            String roleID = tuple.getT1();
                            int maxPosition = tuple.getT2();

                            ServerRole role = ServerRole.builder()
                                    .roleID(roleID)
                                    .serverID(serverID)
                                    .roleName(roleName)
                                    .permissions(permissions)
                                    .position(maxPosition + 1)
                                    .isNew(true)
                                    .build();

                            return serverRoleRepository.save(role);
                        })
                        .flatMap(this::mapServerRoleToDTO)
        ));
    }


    public Mono<AssignTakeRoleDTO> assignRole(String serverID, String roleID, String userID){
        return fetchServerRoleOrThrow(roleID)
                .then(membersService.fetchMemberByUserIDAndServerIDOrThrow(userID,serverID))
                .flatMap(member -> {
                    List<String> rolesIDs = member.getRoles();
                    if (rolesIDs.contains(roleID)) {
                        return Mono.error(new ResponseStatusException(HttpStatus.BAD_REQUEST, "User already has this role"));
                    }
                    rolesIDs.add(roleID);
                    member.setRoles(rolesIDs);
                    return memberRepository.save(member);
                })
                .thenReturn(AssignTakeRoleDTO.builder()
                        .serverID(serverID)
                        .userID(userID)
                        .roleID(roleID)
                        .build());
    }

    public Mono<AssignTakeRoleDTO> takeRole(String serverID, String roleID, String userID){
        return fetchServerRoleOrThrow(roleID)
                .then(membersService.fetchMemberByUserIDAndServerIDOrThrow(userID,serverID))
                .flatMap(member -> {
                    List<String> rolesIDs = member.getRoles();
                    if (rolesIDs.contains(roleID)) {
                        rolesIDs.remove(roleID);
                        member.setRoles(rolesIDs);
                        return memberRepository.save(member);
                    } else {
                        return Mono.error(new ResponseStatusException(HttpStatus.BAD_REQUEST, "User does not have has this role"));
                    }
                })
                .thenReturn(AssignTakeRoleDTO.builder()
                        .serverID(serverID)
                        .userID(userID)
                        .roleID(roleID)
                        .build());
    }

    public Mono<ServerRoleDTO> editRole(String roleID, String roleName, Set<PermissionType> permissions, String serverID, String userID) {
        return checkIfUserTryToAddAdminPermission(userID,serverID,permissions)
                .then(checkIfRoleNameExists(serverID, roleName, roleID))
                .then(fetchServerRoleOrThrow(roleID)
                .flatMap(role->{
                    role.setRoleName(roleName);
                    role.setPermissions(permissions);
                    return serverRoleRepository.save(role);
                })
                .flatMap(this::mapServerRoleToDTO));
    }

    public Mono<ServerRoleDTO> deleteRole(String roleID) {
        return fetchServerRoleOrThrow(roleID)
                .flatMap(role -> {
                    String serverID = role.getServerID();
                    return memberRepository.findAllByServerIdAndRoleID(serverID, roleID)
                            .flatMap(member -> {
                                List<String> updatedRoles = member.getRoles()
                                        .stream()
                                        .filter(id -> !id.equals(roleID))
                                        .toList();
                                member.setRoles(updatedRoles);
                                member.setNew(false);
                                return memberRepository.save(member);
                            })
                            .then(serverRoleRepository.delete(role).thenReturn(role));
                })
                .flatMap(this::mapServerRoleToDTO);
    }

    public Mono<List<ServerRoleDTO>> reorderRoles(String serverID, List<RoleReorderDTO> newOrder) {
        Map<String, Integer> positionMap = newOrder.stream()
                .collect(Collectors.toMap(RoleReorderDTO::roleID, RoleReorderDTO::position));

        return serverRoleRepository.findAllByServerID(serverID)
                .map(role -> {
                    Integer newPosition = positionMap.get(role.getRoleID());
                    if (newPosition != null) {
                        role.setPosition(newPosition);
                    }
                    return role;
                })
                .collectList()
                .flatMapMany(serverRoleRepository::saveAll)
                .flatMap(this::mapServerRoleToDTO)
                .collectList();
    }

    private Mono<Void> checkIfUserTryToAddAdminPermission(String userID, String serverID, Set<PermissionType> permissions){
        Mono<Void> permissionCheck = permissions.contains(PermissionType.ADMIN)
                ? permissionService.canDoOwnerStuff(userID, serverID)
                : Mono.empty();

        return permissionCheck.then();
    }

}
