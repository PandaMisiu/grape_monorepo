import { ServerPermissionsEnum } from "@custom-types/types";
import { RootState } from "@store/store";
import { useSelector } from "react-redux";
import { useParams } from "react-router-dom";

type PropTypes = {
  children: React.ReactNode;
  permission?: ServerPermissionsEnum;
  permissions?: ServerPermissionsEnum[];
  somePermissions?: ServerPermissionsEnum[];
};

export default function PermissionChecker({
  permission,
  permissions,
  somePermissions,
  children,
}: PropTypes) {
  const { serverID } = useParams();
  const { userID } = useSelector((state: RootState) => state.auth);

  const { userPermissions, ownerID } = useSelector((state: RootState) => {
    return state.server[serverID!] || { userPermissions: [], ownerID: "" };
  });

  if (ownerID === userID) {
    return <>{children}</>;
  }

  if (permissions && permissions.length > 0) {
    const hasAllPermissions = permissions.every((perm) =>
      userPermissions.includes(ServerPermissionsEnum[perm])
    );
    if (hasAllPermissions) {
      return <>{children}</>;
    }
    return null;
  }

  if (somePermissions && somePermissions.length > 0) {
    const hasAnyPermissions = somePermissions.some((perm) =>
      userPermissions.includes(ServerPermissionsEnum[perm])
    );
    if (hasAnyPermissions) {
      return <>{children}</>;
    }
    return null;
  }

  if (
    permission !== undefined &&
    userPermissions.includes(ServerPermissionsEnum[permission])
  ) {
    return <>{children}</>;
  }

  return null;
}
