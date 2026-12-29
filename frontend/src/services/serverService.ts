import axios from "axios";
import { validateAnyName } from "./validationService";
import { attachAccessToken } from "./tokenService";
import {
  ChannelGroupType,
  ServerMember,
  ServerRole,
} from "@custom-types/types";
import { fetchServerRoles } from "./roleService";
import { Dispatch } from "@reduxjs/toolkit";
import { addNotification, serverActions } from "@store/store";
import { fetchServerMembers } from "./membersService";

export async function renameServer(
  serverID: string | undefined,
  serverName: string,
  dispatch: Dispatch
) {
  if (!validateAnyName(serverName)) {
    console.error("Invalid server name.");
    return;
  }

  const body = {
    serverID: serverID,
    serverName: serverName,
  };

  try {
    const res = await axios.patch(
      "http://localhost:8083/api/server/rename",
      body,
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
        message: "Successfully renamed the server",
      })
    );
  } catch (error) {
    console.error(error);
    dispatch(
      addNotification({ type: "error", message: "Failed to rename server" })
    );
  }
}

export async function deleteServer(
  serverID: string | undefined,
  dispatch: Dispatch
) {
  try {
    const res = await axios.delete("http://localhost:8083/api/server/delete", {
      headers: {
        Authorization: attachAccessToken(),
      },
      params: {
        serverID: serverID,
      },
    });

    console.log(res.data);
    dispatch(
      addNotification({
        type: "success",
        message: "Successfully deleted the server",
      })
    );
  } catch (error) {
    console.error(error);
    dispatch(
      addNotification({ type: "error", message: "Failed to delete the server" })
    );
  }
}

export async function fetchServerChannels(serverID: string | undefined) {
  if (!serverID) return;
  try {
    const response = await axios.get(
      `http://localhost:8083/api/channels/${serverID}`,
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

export async function fetchAndLoadServerData(
  serverID: string,
  dispatch: Dispatch
) {
  if (!serverID) return;

  const channelsData: Array<ChannelGroupType> = await fetchServerChannels(
    serverID
  );
  const serverMembers: Array<ServerMember> = await fetchServerMembers(serverID);
  const serverRoles: Array<ServerRole> = await fetchServerRoles(serverID);

  dispatch(
    serverActions.setChannelList({
      serverID,
      channels: channelsData,
    })
  );
  dispatch(
    serverActions.setMembersList({
      serverID,
      members: serverMembers,
    })
  );
  dispatch(serverActions.setRolesList({ serverID, roles: serverRoles }));
  dispatch(serverActions.setIsDataFetched({ serverID, isFetched: true }));
}
