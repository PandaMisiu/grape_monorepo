import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@store/store";
import UserAvatar from "@components/general/UserAvatar";
import { useParams } from "react-router-dom";
import RolesDisplayList from "@features/roles/RolesDisplayList";
import PrimaryBtn from "@components/buttons/PrimaryBtn";
import DropdownMenu from "./DropdownMenu";
import { useEffect, useRef, useState } from "react";
import MenuItem from "@components/general/MenuItem";
import { ServerRole } from "@custom-types/types";
import { assignRole } from "@services/roleService";
import {
  canAssignRole,
  canManageMember,
  getMembersMaxPosition,
} from "@services/membersService";
import {
  acceptFriendInvite,
  inviteFriend,
  rejectFriendInvite,
  removeFriend,
} from "@services/friendsService";

type PropTypes = {
  userID: string;
  ref?: React.Ref<HTMLDivElement>;
  style?: React.CSSProperties;
};

export default function UserInfoServerPopup({ userID, ref, style }: PropTypes) {
  const { serverID } = useParams();
  const dispatch = useDispatch();
  const { users } = useSelector((state: RootState) => state.userRegistry);
  const { friendsList, friendInvitesList } = useSelector(
    (state: RootState) => state.friends
  );
  const { userID: myUserID } = useSelector((state: RootState) => state.auth);
  const { members, roles, userPermissions, userMaxPosition, ownerID } =
    useSelector(
      (state: RootState) =>
        state.server[serverID!] || {
          members: [],
          roles: [],
          userPermissions: [],
          userMaxPosition: 999,
          ownerID: "",
        }
    );
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLUListElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const user = users[userID];
  const member = members.find((m) => m.userID === userID);

  const handleOpenMenu = () => {
    setIsDropdownOpen((prev) => !prev);
  };

  async function handleAssignRole(role: ServerRole) {
    if (!member) return;
    assignRole(serverID!, member.userID, role.roleID, dispatch);
    setIsDropdownOpen(false);
  }

  const canManage = canManageMember(
    roles,
    member!,
    userPermissions,
    userMaxPosition,
    myUserID,
    ownerID
  );

  const canAssign = canAssignRole(
    roles,
    member!,
    userPermissions,
    userMaxPosition,
    myUserID,
    ownerID
  );
  const memberMaxPosition = getMembersMaxPosition(
    member!,
    roles,
    ownerID,
    myUserID
  );

  const isSelf = userID === myUserID;

  const invite = friendInvitesList.find(
    (i) =>
      (i.receiverID === myUserID && i.senderID === userID) ||
      (i.receiverID === userID && i.senderID === myUserID)
  );
  const friend = friendsList.find((f) => f.friendID === userID);
  const isFriend = friendsList.some((f) => f.friendID === userID);
  const isInvited = friendInvitesList.some(
    (i) => i.receiverID === myUserID && i.senderID === userID
  );
  const isInviting = friendInvitesList.some(
    (i) => i.receiverID === userID && i.senderID === myUserID
  );

  const isInvitePending = isInvited || isInviting;

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node) &&
        !buttonRef.current?.contains(e.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setIsDropdownOpen(false);
      }
    }

    if (isDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isDropdownOpen]);

  if (!user) return;
  return (
    <div
      className="relative z-60 bg-cst-gray-750 p-5 font-nunito rounded-sm w-[400px] max-h-[300px] h-fit flex flex-col justify-center gap-y-2"
      ref={ref}
      style={style}
    >
      <div className="flex gap-x-2 w-full">
        <UserAvatar size={"large"} userID={userID} />
        <div className="flex flex-col truncate w-full">
          <span className="text-font-primary font-semibold text-lg">
            {member?.serverUsername ?? user.displayUsername}
          </span>
          <div className="flex justify-between items-center w-full">
            <span className="text-font-muted">{user.username}</span>
          </div>
        </div>
      </div>
      <div className="w-full flex justify-end gap-x-2">
        {canAssign && (
          <PrimaryBtn
            ref={buttonRef}
            name="Add role"
            className="w-fit h-fit text-sm !py-1.5 !px-2.5"
            onClick={handleOpenMenu}
          />
        )}
        {!isFriend && !isInvitePending && (
          <PrimaryBtn
            name="Add friend"
            className="w-fit h-fit text-sm !py-1.5 !px-2.5"
            disabled={isSelf}
            onClick={() => inviteFriend(myUserID, user.username)}
          />
        )}
        {!isFriend && isInvitePending && isInviting && (
          <PrimaryBtn
            name="Cancel invite"
            className="w-fit h-fit text-sm !py-1.5 !px-2.5 bg-error-500 hover:bg-error-700"
            disabled={isSelf}
            onClick={() => rejectFriendInvite(invite!.inviteID)}
          />
        )}
        {!isFriend && isInvitePending && isInvited && (
          <PrimaryBtn
            name="Accept invite"
            className="w-fit h-fit text-sm !py-1.5 !px-2.5"
            onClick={() =>
              acceptFriendInvite(invite!.inviteID, userID, myUserID)
            }
          />
        )}
        {isFriend && (
          <PrimaryBtn
            name="Unfriend"
            className="w-fit h-fit text-sm !py-1.5 !px-2.5 bg-error-500 hover:bg-error-700"
            onClick={() => removeFriend(friend?.friendshipID || "")}
          />
        )}
        {isDropdownOpen && (
          <>
            <DropdownMenu
              ref={dropdownRef}
              className="absolute z-[1000] max-h-[200px] overflow-y-auto !left-40 !top-33 max-w-40 "
            >
              {member &&
                (() => {
                  const availableRoles = roles.filter(
                    (role) =>
                      !member.roles.includes(role.roleID) &&
                      role.position >= memberMaxPosition
                  );

                  if (availableRoles.length === 0) {
                    return (
                      <span className="font-nunito font-semibold text-font-muted p-2">
                        No roles
                      </span>
                    );
                  }

                  return availableRoles.map((role) => (
                    <MenuItem
                      key={role.roleID}
                      className="truncate min-h-10 flex items-center"
                      onClick={() => handleAssignRole(role)}
                    >
                      {role.roleName}
                    </MenuItem>
                  ));
                })()}
            </DropdownMenu>
          </>
        )}
      </div>
      {member && member?.roles.length > 0 && (
        <div>
          <RolesDisplayList
            member={member!}
            serverID={serverID!}
            roles={roles}
            canManageMember={canManage}
          />
        </div>
      )}
    </div>
  );
}
