import { ServerMember, ServerRole } from "@custom-types/types";
import RoleDisplayItem from "./RoleDisplayItem";
import { takeRole } from "@services/roleService";
import { useSelector } from "react-redux";
import { RootState } from "@store/store";
import { getMembersMaxPosition } from "@services/membersService";

type PropTypes = {
  member: ServerMember;
  serverID: string;
  roles: ServerRole[];
  canManageMember: boolean;
};

export default function RolesDisplayList({
  member,
  serverID,
  roles,
  canManageMember,
}: PropTypes) {
  async function handleTakeRole(roleID: string) {
    if (!member) return;
    takeRole(serverID, member.userID, roleID);
  }

  const { userMaxPosition } = useSelector(
    (state: RootState) => state.server[serverID] || { userMaxPosition: 9999 }
  );

  return (
    <div className="overflow-y-auto max-h-16 mt-3 flex gap-1 flex-wrap">
      {member?.roles.map((roleID) => (
        <RoleDisplayItem
          key={roleID}
          serverID={serverID}
          userID={member.userID}
          roleID={roleID}
          roleName={
            roles.find((r) => r.roleID === roleID)?.roleName || "Unknown"
          }
          onClick={handleTakeRole}
          position={roles.find((r) => r.roleID === roleID)?.position || 9999}
          userMaxPosition={userMaxPosition}
          memberMaxPosition={getMembersMaxPosition(member, roles)}
          canManageMember={canManageMember}
        />
      ))}
    </div>
  );
}
