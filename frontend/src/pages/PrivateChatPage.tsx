import ChatContent from "@features/chat/ChatContent";
import ChatInput from "@features/chat/ChatInput";
import { fetchAndLoadPrivateChatMessages } from "@services/privateChatService";
import { attachAccessToken } from "@services/tokenService";
import { addNotification, AppDispatch, RootState } from "@store/store";
import axios from "axios";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";

export default function PrivateChatPage() {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const { chatID } = useParams();
  const messageList = useSelector((state: RootState) => {
    if (!chatID) return [];
    return state.privateChat.messages[chatID] || [];
  });

  const dispatch = useDispatch<AppDispatch>();

  async function sendMessage(content: string) {
    const body = {
      chatID: chatID,
      content: content,
    };
    try {
      const res = await axios.post(
        "http://localhost:8084/api/messages/pm/send",
        body,
        {
          headers: {
            Authorization: attachAccessToken(),
          },
        }
      );
    } catch {
      dispatch(
        addNotification({ type: "error", message: "Failed to send message" })
      );
    }
  }

  useEffect(() => {
    if (messageList.length === 0) {
      setIsLoading(true);
      if (!chatID) return;
      fetchAndLoadPrivateChatMessages(chatID, setIsLoading, dispatch);
    }
  }, [dispatch, chatID, messageList.length]);

  return (
    <div className="flex flex-col flex-1 h-full overflow-hidden pb-4 relative">
      <div className="flex flex-col flex-1 min-h-0">
        <ChatContent
          messageList={messageList}
          isServer={false}
          isLoading={isLoading}
        />
      </div>
      <ChatInput isServer={false} sendMessage={sendMessage} />
    </div>
  );
}
