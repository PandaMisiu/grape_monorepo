import MenuItem from "@components/general/MenuItem";
import {
  ServerPermissionsEnum,
  ServerSettingsItemType,
} from "@custom-types/types";
import ModalTitle from "@features/modal/general/ModalTitle";
import { useState } from "react";
import BansContent from "./bans/BansContent";
import InvitesContent from "./invites/InvitesContent";
import ManageServerContent from "./manageServer/ManageServerContent";
import MembersContent from "./members/MembersContent";
import RolesContent from "./roles/RolesContent";
import PermissionChecker from "@features/auth/PermissionChecker";
import ManageChannelsContent from "./manage-channels/ManageChannelsContent";
import { useSelector } from "react-redux";
import { RootState } from "@store/store";
import { useParams } from "react-router-dom";
import { hasPermission, isOwner } from "./roles/permissionUtils";
import useWindowWidth from "@hooks/useWindowWidth";

export default function ServerSettingsModal() {
  function handleItemChange(item: ServerSettingsItemType) {
    setCurrentItem(item);
  }

  const { serverID } = useParams();

  const { userPermissions } = useSelector(
    (state: RootState) => state.server[serverID!] || []
  );

  const [currentItem, setCurrentItem] = useState<ServerSettingsItemType>(
    defaultServerSettingType()
  );

  const width = useWindowWidth();

  function defaultServerSettingType() {
    if (!userPermissions) return "";

    const can = (perm: ServerPermissionsEnum) =>
      hasPermission(perm, userPermissions);

    if (isOwner(userPermissions) || can(ServerPermissionsEnum.ADMIN)) {
      return "manageServer";
    }

    if (can(ServerPermissionsEnum.RENAME_SERVER)) return "manageServer";
    if (can(ServerPermissionsEnum.MANAGE_CHANNELS)) return "manageChannels";
    if (can(ServerPermissionsEnum.MANAGE_ROLES)) return "roles";
    if (can(ServerPermissionsEnum.DELETE_INVITE)) return "invites";
    if (can(ServerPermissionsEnum.BAN_MEMBERS)) return "bans";

    return "manageServer";
  }

  function renderSettingsContent(item: ServerSettingsItemType) {
    switch (item) {
      case "manageServer":
        return <ManageServerContent />;
      case "manageChannels":
        return <ManageChannelsContent />;
      case "roles":
        return <RolesContent />;
      case "members":
        return <MembersContent />;
      case "invites":
        return <InvitesContent />;
      case "bans":
        return <BansContent />;
    }
  }

  return (
    <div className="fixed inset-0 bg-cst-gray-700 px-[15dvw] py-2 max-md:px-2">
      <div className="flex w-full h-full gap-x-2 max-sm:flex-col overflow-y-auto">
        {width < 640 && (
          <div className="pt-2 mb-3">
            <ModalTitle name="Server Settings" verbal={true} />
          </div>
        )}

        <div className="flex flex-col justify-center gap-y-1">
          <ul
            className={`min-w-[170px] w-full h-fit bg-cst-gray-800 rounded-lg p-2 flex flex-col gap-y-1 justify-start
          ${width < 640 ? "max-h-36 overflow-y-auto" : ""}`}
          >
            <PermissionChecker permission={ServerPermissionsEnum.RENAME_SERVER}>
              <MenuItem
                children="Server"
                onClick={() => handleItemChange("manageServer")}
                selected={currentItem === "manageServer"}
              />
            </PermissionChecker>
            <PermissionChecker
              permission={ServerPermissionsEnum.MANAGE_CHANNELS}
            >
              <MenuItem
                children="Channels"
                onClick={() => handleItemChange("manageChannels")}
                selected={currentItem === "manageChannels"}
              />
            </PermissionChecker>
            <PermissionChecker permission={ServerPermissionsEnum.MANAGE_ROLES}>
              <MenuItem
                children="Roles"
                onClick={() => handleItemChange("roles")}
                selected={currentItem === "roles"}
              />
            </PermissionChecker>
            <PermissionChecker permission={ServerPermissionsEnum.ADMIN}>
              <MenuItem
                children="Members"
                onClick={() => handleItemChange("members")}
                selected={currentItem === "members"}
              />
            </PermissionChecker>
            <PermissionChecker permission={ServerPermissionsEnum.DELETE_INVITE}>
              <MenuItem
                children="Invites"
                onClick={() => handleItemChange("invites")}
                selected={currentItem === "invites"}
              />
            </PermissionChecker>
            <PermissionChecker permission={ServerPermissionsEnum.BAN_MEMBERS}>
              <MenuItem
                children="Bans"
                onClick={() => handleItemChange("bans")}
                selected={currentItem === "bans"}
              />
            </PermissionChecker>
          </ul>
        </div>

        <div
          className="flex-1 font-nunito text-font-secondary overflow-y-auto"
          style={{
            maxHeight: width < 640 ? "calc(100vh - 180px)" : "100%",
          }}
        >
          {width >= 640 && (
            <div className="pt-2">
              <ModalTitle name="Server Settings" verbal={true} />
            </div>
          )}
          <div className="p-2 flex flex-col">
            {renderSettingsContent(currentItem)}
          </div>
        </div>
      </div>
    </div>
  );
}
