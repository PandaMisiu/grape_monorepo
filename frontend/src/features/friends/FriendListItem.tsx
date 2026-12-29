import IconBtn from "@components/buttons/IconBtn";
import UserAvatar from "@components/general/UserAvatar";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { RootState } from "@store/store";
import { removeFriend } from "@services/friendsService";

type PropTypes = {
  friendshipID: string;
  friendID: string;
  chatID: string;
  setCurrentTab: (tab: string) => void;
};

export default function FriendListItem({
  friendshipID,
  friendID,
  chatID,
  setCurrentTab,
}: PropTypes) {
  const users = useSelector((state: RootState) => state.userRegistry.users);

  return (
    <div className="w-full min-h-18 h-fit bg-transparent flex items-center py-3 pl-6 pr-10 justify-between font-nunito rounded-sm max-sm:flex-col max-sm:items-start max-sm: gap-y-4 max-sm:pr-2 hover:bg-cst-gray-600 transition-all">
      <div className="flex gap-x-3 items-center">
        <UserAvatar size={"small"} userID={friendID} />
        <div className="flex items-center gap-x-2 max-md:flex-col max-md:items-start">
          <span className="truncate font-bold ">
            {users[friendID]?.displayUsername}
          </span>
          <span className="truncate text-font-muted text-sm">
            {users[friendID]?.username}
          </span>
        </div>
      </div>
      <div className="flex gap-x-5 items-center">
        <Link to={chatID} onClick={() => setCurrentTab(chatID)}>
          <IconBtn
            icon="chat"
            iconStyling="text-font-muted hover:text-font-secondary pt-1"
          />
        </Link>
        <IconBtn
          icon="delete"
          iconStyling="text-font-muted hover:text-error-200"
          onClick={() => removeFriend(friendshipID)}
        />
      </div>
    </div>
  );
}
