import { RootState } from "@store/store";
import { useSelector } from "react-redux";
import FriendListItem from "./FriendListItem";

type PropTypes = {
  setCurrentTab: (tab: string) => void;
};

export default function FriendsContent({ setCurrentTab }: PropTypes) {
  const { friendsList } = useSelector((state: RootState) => state.friends);
  const { chats } = useSelector((state: RootState) => state.privateChat);

  if (friendsList.length === 0) {
    return (
      <div className="flex flex-col p-4 font-nunito text-font-primary w-full">
        <span className="font-bold text-2xl">You have no friends yet</span>
        <span className="text-font-muted mt-1">
          Start connecting by sending or accepting friend requests!
        </span>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col p-4 font-nunito text-font-primary">
      <div className="flex flex-col gap-y-0.5 mt-2 flex-1 overflow-y-auto">
        {friendsList.slice().map((elem) => {
          return (
            <FriendListItem
              key={elem.friendshipID}
              friendshipID={elem.friendshipID}
              friendID={elem.friendID}
              chatID={
                chats.find((c) => c.friendID === elem.friendID)?.chatID || ""
              }
              setCurrentTab={setCurrentTab}
            />
          );
        })}
      </div>
    </div>
  );
}
