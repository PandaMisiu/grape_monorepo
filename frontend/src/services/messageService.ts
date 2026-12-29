import axios from "axios";
import { attachAccessToken } from "./tokenService";

export async function editMessage(
  messageID: string,
  destination: string,
  content: string,
  channelOrPM: "channel" | "pm"
) {
  if (!destination) return;
  const res = await axios.patch(
    `http://localhost:8084/api/messages/${channelOrPM}/edit`,
    {
      messageID: messageID,
      destination: destination,
      content: content,
    },
    {
      headers: {
        Authorization: attachAccessToken(),
      },
    }
  );

  console.log(res.data);
}

export async function deleteChannelMessage(
  messageID: string,
  destination: string,
  serverID: string
) {
  if (!destination || !serverID) return;
  const res = await axios.delete(
    `http://localhost:8084/api/messages/channel/delete`,
    {
      headers: {
        Authorization: attachAccessToken(),
      },
      params: {
        messageID: messageID,
        destination: destination,
        serverID: serverID,
      },
    }
  );

  console.log(res.data);
}

export async function deletePrivateMessage(
  messageID: string,
  destination: string
) {
  if (!destination) return;
  const res = await axios.delete(
    `http://localhost:8084/api/messages/pm/delete`,
    {
      headers: {
        Authorization: attachAccessToken(),
      },
      params: {
        messageID: messageID,
        destination: destination,
      },
    }
  );

  console.log(res.data);
}
