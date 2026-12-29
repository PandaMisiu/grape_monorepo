import { ChannelGroupType, ChannelListElement } from "@custom-types/types";
import { attachAccessToken } from "./tokenService";
import { validateAnyName } from "./validationService";
import axios from "axios";
import { Dispatch } from "@reduxjs/toolkit";
import { addNotification, voiceActions } from "@store/store";

export async function createChannel(
  event: React.MouseEvent<HTMLButtonElement>,
  channelName: string,
  channelType: string,
  groupID: string,
  serverID: string | undefined,
  dispatch: Dispatch
) {
  event.preventDefault();

  if (!validateAnyName(channelName)) {
    dispatch(
      addNotification({
        type: "error",
        message:
          "Name must be 1-50 characters. Letters, numbers and some special signs.",
      })
    );
    return;
  }

  if (!channelType) {
    dispatch(
      addNotification({ type: "error", message: "Pick a channel type." })
    );
    return;
  }

  if (!groupID) {
    dispatch(
      addNotification({ type: "error", message: "Pick a channel group." })
    );
    return;
  }

  const body = {
    channelName: channelName,
    groupID: groupID,
    serverID: serverID,
    type: channelType,
  };

  try {
    const res = await axios.post(
      "http://localhost:8083/api/channels/channel",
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
        message: "Successfully created channel.",
      })
    );
  } catch {
    dispatch(
      addNotification({ type: "error", message: "Something went wrong." })
    );
  }
}

export async function renameChannel(
  channelName: string,
  channelID: string,
  groupID: string | unknown,
  serverID: string | undefined,
  dispatch: Dispatch
) {
  if (!validateAnyName(channelName)) {
    dispatch(
      addNotification({
        type: "error",
        message:
          "Name must be 1-50 characters. Letters, numbers and some special signs.",
      })
    );
    return;
  }

  const body = {
    channelID,
    groupID,
    serverID,
    newChannelName: channelName,
  };

  try {
    await axios.put("http://localhost:8083/api/channels/channel", body, {
      headers: {
        Authorization: attachAccessToken(),
      },
    });

    dispatch(
      addNotification({
        type: "success",
        message: "Successfully renamed channel.",
      })
    );
  } catch {
    dispatch(
      addNotification({ type: "error", message: "Something went wrong." })
    );
  }
}

export async function deleteChannel(
  serverID: string | undefined,
  channelID: string,
  dispatch: Dispatch
) {
  const params = {
    serverID: serverID,
    channelID: channelID,
  };
  try {
    const res = await axios.delete(
      "http://localhost:8083/api/channels/channel",
      {
        params: params,
        headers: {
          Authorization: attachAccessToken(),
        },
      }
    );

    console.log(res.data);
    dispatch(
      addNotification({
        type: "success",
        message: "Successfully deleted channel.",
      })
    );
  } catch {
    dispatch(
      addNotification({ type: "error", message: "Something went wrong." })
    );
  }
}

export async function createChannelGroup(
  groupName: string,
  serverID: string | undefined,
  dispatch: Dispatch
) {
  if (!validateAnyName(groupName)) {
    dispatch(
      addNotification({
        type: "error",
        message:
          "Name must be 1-50 characters. Letters, numbers and some special signs.",
      })
    );
    return;
  }

  const body = {
    groupName: groupName,
    serverID: serverID,
  };

  try {
    await axios.post("http://localhost:8083/api/channels/group", body, {
      headers: {
        Authorization: attachAccessToken(),
      },
    });

    dispatch(
      addNotification({
        type: "success",
        message: "Successfully created channel group.",
      })
    );
  } catch {
    dispatch(
      addNotification({ type: "error", message: "Something went wrong." })
    );
  }
}

export async function renameChannelGroup(
  groupID: string,
  groupName: string,
  serverID: string | undefined,
  dispatch: Dispatch
) {
  if (!validateAnyName(groupName)) {
    dispatch(
      addNotification({
        type: "error",
        message:
          "Name must be 1-50 characters. Letters, numbers and some special signs.",
      })
    );
    return;
  }

  const body = {
    groupID: groupID,
    serverID: serverID,
    newGroupName: groupName,
  };

  try {
    const res = await axios.put(
      "http://localhost:8083/api/channels/group",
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
        message: "Successfully renamed channel group.",
      })
    );
  } catch {
    dispatch(
      addNotification({ type: "error", message: "Something went wrong." })
    );
  }
}

export async function deleteChannelGroup(
  groupID: string,
  serverID: string | undefined,
  isGroupBoxChecked: boolean,
  dispatch: Dispatch
) {
  if (!isGroupBoxChecked || !groupID) {
    dispatch(
      addNotification({
        type: "error",
        message: "Pick a channel group and ensure you have read the text",
      })
    );
    return;
  }

  const params = {
    serverID: serverID,
    groupID: groupID,
  };

  try {
    const res = await axios.delete("http://localhost:8083/api/channels/group", {
      params: params,
      headers: {
        Authorization: attachAccessToken(),
      },
    });

    console.log(res.data);
    dispatch(
      addNotification({
        type: "success",
        message: "Successfully deleted channel group.",
      })
    );
  } catch {
    dispatch(
      addNotification({ type: "error", message: "Something went wrong." })
    );
  }
}

export function findChannelByID(
  groups: ChannelGroupType[],
  targetChannelID: string
): ChannelListElement | undefined {
  for (const group of groups) {
    const channel = group.channels.find((c) => c.channelID === targetChannelID);
    if (channel) return channel;
  }
  return undefined;
}

export async function fetchUsersOnVoiceChannel(
  channelID: string,
  dispatch: Dispatch
) {
  const params = {
    channelID: channelID,
  };

  const res = await axios.get("http://localhost:8085/api/voice/channel/users", {
    params: params,
    headers: {
      Authorization: attachAccessToken(),
    },
  });

  dispatch(
    voiceActions.setChannelUserCount({
      channelID: channelID,
      userCount: res.data.data.total,
    })
  );
}

export async function reorderChannels(
  serverID: string,
  newOrder: ChannelGroupType[],
  dispatch: Dispatch
) {
  const body = {
    serverID,
    newOrder,
  };

  try {
    const res = await axios.put(
      "http://localhost:8083/api/channels/reorder",
      body,
      {
        headers: {
          Authorization: attachAccessToken(),
        },
      }
    );
    console.log(res.data);
  } catch {
    dispatch(
      addNotification({ type: "error", message: "Error ordering channels" })
    );
  }
}
