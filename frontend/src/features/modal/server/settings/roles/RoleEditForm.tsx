import InputField from "@components/general/InputField";
import ModalTitle from "@features/modal/general/ModalTitle";
import { useEffect, useState } from "react";
import { defaultPermissions, PERMISSION_KEYS } from "./permissionUtils";
import { ServerPermissions, ServerPermissionsEnum } from "@custom-types/types";
import PermissionCheckbox from "./PermissionCheckbox";
import PrimaryBtn from "@components/buttons/PrimaryBtn";
import { deleteRole, editServerRole } from "@services/roleService";
import { useDispatch } from "react-redux";
import { confirmDialog } from "@features/confirm-dialog/confirmThunk";
import { AppDispatch } from "@store/store";

type PropTypes = {
  closeEditor: () => void;
  serverID: string;
  roleID: string;
  currentRoleName: string;
  permissions: string[];
};

export default function RoleEditForm({
  closeEditor,
  serverID,
  roleID,
  currentRoleName,
  permissions,
}: PropTypes) {
  const dispatch = useDispatch<AppDispatch>();
  const [roleName, setRoleName] = useState(currentRoleName);
  const [permissionValues, setPermissionValues] =
    useState<ServerPermissions>(defaultPermissions);

  useEffect(() => {
    setPermissionValues((prev) => {
      const updated = { ...prev };
      for (const key of Object.values(permissions) as Array<
        keyof ServerPermissions
      >) {
        updated[key] = true;
      }
      return updated;
    });
  }, [permissions]);

  function togglePermission(permission: keyof ServerPermissions) {
    setPermissionValues((prev) => ({
      ...prev,
      [permission]: !prev[permission],
    }));
  }

  return (
    <div
      className="fixed inset-0 bg-transparent flex justify-center items-center z-10 backdrop-brightness-50"
      onMouseDown={closeEditor}
    >
      <div
        className="bg-cst-gray-700 rounded-md z-20 max-h-[90dvh] overflow-y-auto w-[80%] max-w-[600px] flex flex-col"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <ModalTitle name="Editing role" closeFunction={closeEditor} />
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
        <div className="w-full p-3 flex gap-x-3 max-sm:text-sm">
          <PrimaryBtn
            name={"Edit Role"}
            className="flex-3 whitespace-nowrap"
            onClick={() => {
              editServerRole(
                roleID,
                serverID,
                roleName,
                permissionValues,
                dispatch,
                closeEditor
              );
            }}
          />
          <PrimaryBtn
            name={"Delete Role"}
            className="flex-1 whitespace-nowrap bg-error-500 hover:bg-error-700"
            onClick={async () => {
              const confirmed = await dispatch(
                confirmDialog({
                  message: "Do you want to delete this role?",
                })
              );
              if (confirmed) {
                await deleteRole(serverID, roleID, dispatch);
                closeEditor();
              }
            }}
          />
        </div>
      </div>
    </div>
  );
}
