import InputField from "@components/general/InputField";
import ModalTitle from "@features/modal/general/ModalTitle";
import { useState } from "react";
import PermissionCheckbox from "./PermissionCheckbox";
import { ServerPermissions, ServerPermissionsEnum } from "@custom-types/types";
import { defaultPermissions, PERMISSION_KEYS } from "./permissionUtils";
import PrimaryBtn from "@components/buttons/PrimaryBtn";
import { createServerRole } from "@services/roleService";
import { useParams } from "react-router-dom";
import { useDispatch } from "react-redux";

type PropTypes = {
  closeCreator: () => void;
};

export default function RoleCreatorForm({ closeCreator }: PropTypes) {
  const [roleName, setRoleName] = useState("");
  const dispatch = useDispatch();
  const [permissionValues, setPermissionValues] =
    useState<ServerPermissions>(defaultPermissions);
  const { serverID } = useParams();
  function togglePermission(permission: keyof ServerPermissions) {
    setPermissionValues((prev) => ({
      ...prev,
      [permission]: !prev[permission],
    }));
  }

  return (
    <div
      className="fixed inset-0 bg-transparent flex justify-center items-center z-10 backdrop-brightness-50"
      onMouseDown={closeCreator}
    >
      <div
        className="bg-cst-gray-700 rounded-md z-20 max-h-[90dvh] overflow-y-auto w-[80%] max-w-[600px] flex flex-col"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <ModalTitle name="Role creator" closeFunction={closeCreator} />
        <div className="p-4 mt-4 w-full">
          <InputField
            type={"text"}
            label={"ROLE NAME"}
            name={"role_name"}
            required={true}
            value={roleName}
            onChange={(event) => setRoleName(event.target.value)}
          />
        </div>
        <div className="flex flex-col gap-y-1 px-4 overflow-y-auto flex-1">
          <div className="text-font-muted">
            Admin gives user{" "}
            <span className="text-error-300 font-bold">ALL</span> permissions
          </div>

          {PERMISSION_KEYS.map((permission) => {
            if (permission === ServerPermissionsEnum.OWNER) return;
            return (
              <PermissionCheckbox
                key={permission}
                id={permission}
                label={permission.replace(/_/g, " ").toUpperCase()}
                setCheckboxValue={() => togglePermission(permission)}
                isChecked={permissionValues[permission]}
              />
            );
          })}
        </div>
        <div className="w-full p-3">
          <PrimaryBtn
            name={"Create Role"}
            className="w-full"
            onClick={() => {
              createServerRole(
                serverID,
                roleName,
                permissionValues,
                dispatch,
                closeCreator
              );
            }}
          />
        </div>
      </div>
    </div>
  );
}
