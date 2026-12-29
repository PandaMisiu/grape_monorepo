import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { ChatMessageType } from "@custom-types/types";
import ChatContent from "@features/chat/ChatContent";
import ChatInput from "@features/chat/ChatInput";
import {
  addNotification,
  AppDispatch,
  channelActions,
  RootState,
} from "@store/store";
import { useDispatch, useSelector } from "react-redux";
import { attachAccessToken } from "@services/tokenService";

export default function TextChannelPage() {
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const { messageList } = useSelector((state: RootState) => state.channel);

  const { channelID, serverID } = useParams();
  const dispatch = useDispatch<AppDispatch>();

  async function sendMessage(content: string) {
    const body = {
      serverID: serverID,
      channelID: channelID,
      content: content,
    };
    try {
      const res = await axios.post(
        "http://localhost:8084/api/messages/channel/send",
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
        addNotification({ type: "error", message: "Failed to send message" })
      );
    }
  }

  useEffect(() => {
    setIsLoading(true);

    const fetchMessages = async () => {
      try {
        const response = await axios.get<ChatMessageType[]>(
          `http://localhost:8084/api/messages/${channelID}`,
          {
            headers: {
              Authorization: attachAccessToken(),
            },
          }
        );

        dispatch(channelActions.setMessageList(response.data));
        setIsLoading(false);
      } catch (error) {
        console.error("Error fetching messages:", error);
      }
    };

    fetchMessages();
  }, [channelID, dispatch]);

  if (isLoading)
    return (
      <div className="flex justify-center items-center flex-1 w-full font-nunito font-semibold">
        Loading...
      </div>
    );

  return (
    <div className="flex flex-col flex-1 h-full overflow-hidden pb-4 relative">
      <div className="flex flex-col flex-1 min-h-0">
        <ChatContent
          messageList={messageList}
          isServer={true}
          isLoading={isLoading}
        />
      </div>
      <ChatInput isServer={true} sendMessage={sendMessage} />
    </div>
  );
}
