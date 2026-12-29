import IconBtn from "@components/buttons/IconBtn";
import PrimaryBtn from "@components/buttons/PrimaryBtn";
import MenuItem from "@components/general/MenuItem";
import UserAvatar from "@components/general/UserAvatar";
import { ServerRole } from "@custom-types/types";
import { confirmDialog } from "@features/confirm-dialog/confirmThunk";
import RolesDisplayList from "@features/roles/RolesDisplayList";
import DropdownMenu from "@features/server/DropdownMenu";
import {
  banMember,
  canAssignRole,
  canManageMember,
  getMembersMaxPosition,
  kickMember,
} from "@services/membersService";
import { assignRole } from "@services/roleService";
import { AppDispatch, RootState } from "@store/store";
import { formatDDmmYYYY_HHMM } from "@utils/dateFormatter";
import { useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";

type PropTypes = {
  userID: string;
  joinedAt: string;
};

export default function MemberListItem({ userID, joinedAt }: PropTypes) {
  const { serverID } = useParams();
  const dispatch = useDispatch<AppDispatch>();

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [dropdownPos, setDropdownPos] = useState<{
    x: number;
    y: number;
  } | null>(null);

  const { ownerID, roles, members, userPermissions, userMaxPosition } =
    useSelector(
      (state: RootState) =>
        state.server[serverID!] || {
          members: [],
          roles: [],
          ownerID: "",
          userPermissions: [],
          userMaxPosition: 999,
        }
    );

  const member = members.find((member) => member.userID === userID);

  const { users } = useSelector((state: RootState) => state.userRegistry);
  const { userID: myUserID } = useSelector((state: RootState) => state.auth);

  const dropdownRef = useRef<HTMLUListElement>(null);

  const handleOpenMenu = (e: React.MouseEvent) => {
    setDropdownPos({ x: e.clientX, y: e.clientY });
    setIsDropdownOpen((prev) => !prev);
  };

  async function handleKickMember() {
    const confirmed = await dispatch(
      confirmDialog({
        message: "Do you want to kick this member?",
      })
    );
    if (confirmed) {
      kickMember(serverID!, member?.userID || "", dispatch);
    }
  }

  async function handleBanMember() {
    const confirmed = await dispatch(
      confirmDialog({
        message: "Do you want to BAN this member?",
      })
    );
    if (confirmed) {
      banMember(serverID!, member?.userID || "", dispatch);
    }
  }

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

  if (!members || !roles) return <></>;

  return (
    <>
      {isDropdownOpen && (
        <div className="fixed w-dvw h-dvh" onClick={handleOpenMenu}></div>
      )}

      <li
        key={userID}
        className="w-full font-nunito p-2.5 pl-3 flex bg-cst-gray-800 rounded-md min-h-20 flex-col max-w-[500px]"
      >
        <div className="flex justify-end">
          {userID !== ownerID ? (
            <div className="flex gap-x-1">
              <IconBtn
                icon="block"
                className="hover:text-error-400"
                onClick={handleBanMember}
              />
              <IconBtn
                icon="delete"
                className="hover:text-error-400"
                onClick={handleKickMember}
              />
            </div>
          ) : (
            <span className="text-cst-green-400 font-bold">OWNER</span>
          )}
        </div>
        <div className="flex justify-between flex-col items-start gap-y-4">
          <div className="flex gap-x-3 min-w-40 items-center">
            <UserAvatar size={"medium"} userID={member?.userID} />
            <div className="flex flex-col justify-center">
              <span className="text-font-secondary text-md font-bold truncate">
                {member?.serverUsername
                  ? member.serverUsername
                  : users[userID]?.displayUsername || "Unknown User"}
              </span>
              <span className="text-font-muted text-sm truncate">
                {users[userID]?.username}
              </span>
            </div>
          </div>
          <div className="flex flex-col gap-y-2 h-full justify-center w-full">
            <div className="flex gap-x-2 text-font-muted text-sm items-center max-sm:flex-col-reverse max-sm:items-start max-sm:gap-y-2">
              <div className="relative w-full">
                {canAssign && (
                  <PrimaryBtn
                    name={"Add role"}
                    className="!py-1 !px-1.5 mr-2 h-fit w-fit whitespace-nowrap max-sm:w-full"
                    onClick={handleOpenMenu}
                  />
                )}
                {isDropdownOpen && dropdownPos && (
                  <DropdownMenu
                    ref={dropdownRef}
                    className="max-h-[240px] overflow-y-auto"
                    style={{
                      position: "fixed",
                      top: dropdownPos.y + 5,
                      left: dropdownPos.x + 5,
                      width: 200,
                      zIndex: 9999,
                    }}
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
                )}
              </div>
              <div className="flex gap-x-2">
                <span>JOINED:</span>
                <span className="text-font-secondary font-bold whitespace-nowrap">
                  {formatDDmmYYYY_HHMM(joinedAt)}
                </span>
              </div>
            </div>
          </div>
        </div>
        {member && member.roles.length !== 0 && (
          <RolesDisplayList
            member={member!}
            serverID={serverID!}
            roles={roles}
            canManageMember={canManage}
          />
        )}
      </li>
    </>
  );
}
