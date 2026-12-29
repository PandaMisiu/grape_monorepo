import { useSelector } from "react-redux";
import PrivateChatItem from "./PrivateChatItem";
import { RootState } from "@store/store";

type PropTypes = {
  currentTab: string;
  setCurrentTab: (chatID: string) => void;
};

export default function PrivateChats({ currentTab, setCurrentTab }: PropTypes) {
  const { chats } = useSelector((state: RootState) => state.privateChat);
  return (
    <div className="flex-1">
      <span className="text-font-muted font-nunito text-xs ml-4 mb-1 font-bold px-2 block">
        PRIVATE MESSAGES
      </span>
      <div className="flex flex-col gap-y-0.5 overflow-y-scroll px-2">
        {chats
          .slice()
          .sort(
            (a, b) =>
              new Date(b.lastMessageSentAt).getTime() -
              new Date(a.lastMessageSentAt).getTime()
          )
          .map((chat) => (
            <PrivateChatItem
              key={chat.chatID}
              friendID={chat.friendID}
              chatID={chat.chatID}
              selected={currentTab === chat.chatID}
              setCurrentTab={setCurrentTab}
            />
          ))}
      </div>
    </div>
  );
}
