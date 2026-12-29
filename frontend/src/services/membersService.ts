import axios from "axios";
import { attachAccessToken } from "./tokenService";
import { ServerMember, ServerRole } from "@custom-types/types";
import { Dispatch } from "@reduxjs/toolkit";
import { addNotification } from "@store/store";

export async function kickMember(
  serverID: string,
  userID: string,
  dispatch: Dispatch
) {
  try {
    const res = await axios.delete("http://localhost:8083/api/members/kick", {
      headers: {
        Authorization: attachAccessToken(),
      },
      params: {
        serverID: serverID,
        userID: userID,
      },
    });

    console.log(res.data);
    dispatch(
      addNotification({ type: "success", message: "User kicked successfully" })
    );
  } catch (error) {
    console.error(error);
    dispatch(
      addNotification({ type: "error", message: "Failed to kick member" })
    );
  }
}

export async function banMember(
  serverID: string,
  userID: string,
  dispatch: Dispatch
) {
  try {
    const res = await axios.post(
      "http://localhost:8083/api/members/ban",
      {
        serverID: serverID,
        userID: userID,
      },
      {
        headers: {
          Authorization: attachAccessToken(),
        },
      }
    );

    console.log(res.data);
    dispatch(
      addNotification({ type: "success", message: "User banned successfully" })
    );
  } catch (error) {
    console.error(error);
    dispatch(
      addNotification({ type: "error", message: "Failed to ban member" })
    );
  }
}

export async function unbanMember(
  banID: string,
  serverID: string,
  userID: string,
  dispatch: Dispatch
) {
  try {
    const res = await axios.post(
      "http://localhost:8083/api/members/unban",
      {
        banID: banID,
        serverID: serverID,
        userID: userID,
      },
      {
        headers: {
          Authorization: attachAccessToken(),
        },
      }
    );

    console.log(res.data);
    dispatch(
      addNotification({
        type: "success",
        message: "User unbanned successfully",
      })
    );
  } catch {
    dispatch(
      addNotification({ type: "error", message: "Failed to unban member" })
    );
  }
}

export async function changeServerUsername(
  serverID: string,
  userID: string,
  newUsername: string,
  dispatch: Dispatch
) {
  try {
    const res = await axios.patch(
      "http://localhost:8083/api/members/username",
      {
        serverID: serverID,
        userID: userID,
        newUsername: newUsername,
      },
      {
        headers: {
          Authorization: attachAccessToken(),
        },
      }
    );

    console.log(res.data);
    dispatch(
      addNotification({
        type: "success",
        message: "Server username changed successfully",
      })
    );
  } catch (error) {
    console.error(error);
    dispatch(
      addNotification({
        type: "error",
        message: "Failed to change server username",
      })
    );
  }
}

export async function leaveServer(serverID: string, dispatch: Dispatch) {
  try {
    const res = await axios.delete("http://localhost:8083/api/members/leave", {
      headers: {
        Authorization: attachAccessToken(),
      },
      params: {
        serverID: serverID,
      },
    });

    console.log(res.data);
  } catch (error) {
    console.error(error);
    dispatch(
      addNotification({ type: "error", message: "Failed to leave server" })
    );
  }
}

export async function fetchServerMembers(serverID: string | undefined) {
  if (!serverID) return;
  try {
    const response = await axios.get(
      `http://localhost:8083/api/members?serverID=${serverID}`,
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

export function getMembersMaxPosition(
  member: ServerMember,
  roles: ServerRole[],
  ownerID?: string,
  currentUserID?: string
): number {
  if (currentUserID && ownerID && currentUserID === ownerID) return 0;

  if (ownerID && member.userID === ownerID) return 0;

  if (!member) return 999;
  let maxPosition = 999;
  member.roles.forEach((roleID) => {
    const role = roles.find((r) => r.roleID === roleID);
    if (role && role?.position < maxPosition) maxPosition = role?.position;
  });
  return maxPosition;
}

export function canManageMember(
  roles: ServerRole[],
  member: ServerMember,
  userPermissions: string[],
  userMaxPosition: number,
  myUserID: string,
  ownerID: string
) {
  if (!member) return false;
  if (myUserID === ownerID) return true;
  if (member.userID === ownerID) return false;
  if (member.userID === myUserID) return true;
  if (userPermissions.includes("ADMIN")) {
    const memberMaxPosition = getMembersMaxPosition(member, roles);
    return userMaxPosition <= memberMaxPosition;
  }

  return false;
}

export function canAssignRole(
  roles: ServerRole[],
  member: ServerMember,
  userPermissions: string[],
  userMaxPosition: number,
  myUserID: string,
  ownerID: string
) {
  if (!member) return false;
  if (myUserID === ownerID) return true;
  if (member.userID === ownerID) return false;
  if (userPermissions.includes("ADMIN")) {
    const memberMaxPosition = getMembersMaxPosition(member, roles);
    return userMaxPosition <= memberMaxPosition;
  }

  return false;
}
