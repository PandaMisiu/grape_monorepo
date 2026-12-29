import UserAvatar from "@components/general/UserAvatar";
import ContextMenu from "@features/context-menu/ContextMenu";
import { RootState } from "@store/store";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import PrivateChatContextMenu from "./PrivateChatContextMenu";

type PropTypes = {
  friendID: string;
  chatID: string;
  selected?: boolean;
  setCurrentTab?: (chatID: string) => void;
};

export default function PrivateChatItem({
  friendID,
  chatID,
  selected,
  setCurrentTab,
}: PropTypes) {
  const { users } = useSelector((state: RootState) => state.userRegistry);
  const { friendsList } = useSelector((state: RootState) => state.friends);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);

  const isFriend = friendsList.some((f) => f.friendID === friendID);
  const friend = friendsList.find((f) => f.friendID === friendID);

  useEffect(() => {
    if (isFriend) setPos(null);
  }, [isFriend]);

  return (
    <>
      {isFriend && (
        <ContextMenu
          pos={pos}
          setPos={setPos}
          menu={
            <PrivateChatContextMenu
              setPos={setPos}
              friendshipID={friend!.friendshipID}
            />
          }
        >
          {null}
        </ContextMenu>
      )}
      <Link
        to={`${chatID}`}
        className={`w-full min-h-13 rounded-lg flex gap-x-3 justify-start items-center pl-3 pr-3 hover:bg-cst-gray-600 active:bg-cst-gray-550 select-none transition ${
          selected && "!bg-cst-gray-525 text-font-primary"
        }`}
        onClick={() => setCurrentTab && setCurrentTab(chatID)}
        onContextMenu={(e) => {
          e.preventDefault();
          setPos({ x: e.pageX, y: e.pageY });
        }}
      >
        <UserAvatar size="small" userID={friendID} />
        <span className="text-font-primary font-nunito truncate text-base">
          {users[friendID]?.displayUsername || "Unknown User"}
        </span>
      </Link>
    </>
  );
}
