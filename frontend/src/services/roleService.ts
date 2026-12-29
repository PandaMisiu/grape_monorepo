import { RoleReorder, ServerPermissions } from "@custom-types/types";
import { validateAnyName } from "./validationService";
import axios from "axios";
import { attachAccessToken } from "./tokenService";
import { Dispatch } from "@reduxjs/toolkit";
import { addNotification } from "@store/store";

export async function fetchServerRoles(serverID: string | undefined) {
  if (!serverID) return;
  try {
    const response = await axios.get(
      `http://localhost:8083/api/roles/${serverID}`,
      {
        headers: {
          Authorization: attachAccessToken(),
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error(error);
  }
}

export async function createServerRole(
  serverID: string | undefined,
  roleName: string,
  permissions: ServerPermissions,
  dispatch: Dispatch,
  closeCreator: () => void
) {
  if (!serverID) return;
  if (!validateAnyName(roleName)) {
    console.log("Role name is invalid format");
    dispatch(
      addNotification({ type: "error", message: "Role name is invalid format" })
    );
    return;
  }

  try {
    const permissionsSet = Object.entries(permissions)
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      .filter(([_, value]) => value === true)
      .map(([key]) => key);

    const response = await axios.post(
      "http://localhost:8083/api/roles",
      {
        serverID,
        roleName,
        permissions: permissionsSet,
      },
      {
        headers: {
          Authorization: attachAccessToken(),
        },
      }
    );

    console.log(response.data);
    dispatch(
      addNotification({ type: "success", message: "Role created successfuly" })
    );
    closeCreator();
  } catch (error) {
    console.error(error);
    dispatch(
      addNotification({ type: "error", message: "Failed to create role" })
    );
  }
}

export async function editServerRole(
  roleID: string,
  serverID: string | undefined,
  roleName: string,
  permissions: ServerPermissions,
  dispatch: Dispatch,
  closeEditor: () => void
) {
  if (!serverID) return;
  if (!validateAnyName(roleName)) {
    console.log("Role name is invalid format");
    dispatch(
      addNotification({ type: "error", message: "Role name is invalid format" })
    );
    return;
  }

  try {
    const permissionsSet = Object.entries(permissions)
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      .filter(([_, value]) => value === true)
      .map(([key]) => key);

    const response = await axios.put(
      "http://localhost:8083/api/roles",
      {
        roleID,
        serverID,
        roleName,
        permissions: permissionsSet,
      },
      {
        headers: {
          Authorization: attachAccessToken(),
        },
      }
    );

    console.log(response.data);
    dispatch(
      addNotification({ type: "success", message: "Role edited successfully" })
    );
    closeEditor();
  } catch (error) {
    console.error(error);
    dispatch(
      addNotification({ type: "error", message: "Failed to edit role" })
    );
  }
}

export async function assignRole(
  serverID: string,
  userID: string,
  roleID: string,
  dispatch: Dispatch
) {
  try {
    const response = await axios.post(
      "http://localhost:8083/api/roles/assign",
      {
        serverID,
        roleID,
        userID,
      },
      {
        headers: {
          Authorization: attachAccessToken(),
        },
      }
    );

    console.log(response.data);
  } catch (error) {
    console.error(error);
    dispatch(
      addNotification({ type: "error", message: "User already has this role" })
    );
  }
}

export async function takeRole(
  serverID: string,
  userID: string,
  roleID: string
) {
  try {
    const response = await axios.post(
      "http://localhost:8083/api/roles/take",
      {
        serverID,
        roleID,
        userID,
      },
      {
        headers: {
          Authorization: attachAccessToken(),
        },
      }
    );

    console.log(response.data);
  } catch (error) {
    console.error(error);
  }
}

export async function deleteRole(
  serverID: string,
  roleID: string,
  dispatch: Dispatch
) {
  try {
    const response = await axios.delete(
      "http://localhost:8083/api/roles",

      {
        headers: {
          Authorization: attachAccessToken(),
        },
        params: {
          serverID,
          roleID,
        },
      }
    );

    console.log(response.data);
    dispatch(
      addNotification({ type: "success", message: "Role deleted successfully" })
    );
  } catch (error) {
    console.error(error);
    dispatch(
      addNotification({ type: "error", message: "Failed to delete role" })
    );
  }
}

export async function reorderRoles(
  serverID: string,
  order: RoleReorder[],
  dispatch: Dispatch
) {
  try {
    const response = await axios.patch(
      "http://localhost:8083/api/roles/reorder",
      {
        serverID,
        order,
      },
      {
        headers: {
          Authorization: attachAccessToken(),
        },
      }
    );

    console.log(response.data);
    dispatch(
      addNotification({
        type: "success",
        message: "Roles reordered successfully",
      })
    );
  } catch (error) {
    console.error(error);
    dispatch(
      addNotification({ type: "error", message: "Failed to reorder roles" })
    );
  }
}
