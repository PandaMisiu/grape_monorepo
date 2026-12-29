import IconBtn from "@components/buttons/IconBtn";
import { ServerPermissionsEnum } from "@custom-types/types";
import PermissionChecker from "@features/auth/PermissionChecker";
import { RootState } from "@store/store";
import { useSelector } from "react-redux";

type PropTypes = {
  userID: string;
  serverID: string;
  roleName: string;
  roleID: string;
  onClick: (roleID: string) => void;
  position: number;
  userMaxPosition: number;
  memberMaxPosition: number;
  canManageMember: boolean;
};

export default function RoleDisplayItem({
  userID,
  serverID,
  roleName,
  roleID,
  onClick,
  position,
  userMaxPosition,
  memberMaxPosition,
  canManageMember,
}: PropTypes) {
  const currentUserID = useSelector((state: RootState) => state.auth.userID);
  const { ownerID } = useSelector((state: RootState) => state.server[serverID]);

  const isAbleToInteract =
    currentUserID === ownerID ||
    userID === currentUserID ||
    userMaxPosition < position ||
    memberMaxPosition > userMaxPosition;

  return (
    <div className="rounded-full text-sm py-0.5 px-2 border border-white flex items-center justify-center gap-x-0.5">
      <span>{roleName}</span>
      <PermissionChecker permission={ServerPermissionsEnum.MANAGE_ROLES}>
        {canManageMember && isAbleToInteract && (
          <IconBtn
            icon="close"
            iconStyling="!text-sm"
            className="hover:text-error-400"
            onClick={() => onClick(roleID)}
          />
        )}
      </PermissionChecker>
    </div>
  );
}
