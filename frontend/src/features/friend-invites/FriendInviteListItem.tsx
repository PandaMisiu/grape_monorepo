import IconBtn from "@components/buttons/IconBtn";
import UserAvatar from "@components/general/UserAvatar";
import {
  acceptFriendInvite,
  rejectFriendInvite,
} from "@services/friendsService";
import { RootState } from "@store/store";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";

type PropTypes = {
  inviteID: string;
  senderID: string;
  receiverID: string;
};

export default function FriendInviteListItem({
  inviteID,
  senderID,
  receiverID,
}: PropTypes) {
  const [isSender, setIsSender] = useState(false);
  const userID = useSelector((state: RootState) => state.auth.userID);
  const users = useSelector((state: RootState) => state.userRegistry.users);

  useEffect(() => {
    setIsSender(senderID === userID);
  }, [senderID, userID]);

  return (
    <li className="h-18 w-full bg-transparent rounded-sm py-2 pl-6 pr-10 flex justify-between items-center font-nunito text-font-primary hover:bg-cst-gray-600 transition-all">
      <div className="flex gap-x-3 items-center max-w-100">
        <div className="truncate text-font-muted font-bold text-xs w-20 max-sm:hidden">
          {isSender ? "OUTGOING" : "INCOMING"}
        </div>
        <UserAvatar size={"small"} userID={isSender ? userID : senderID} />
        <div className="flex items-center gap-x-2 max-md:flex-col max-md:items-start">
          <span className="truncate font-bold">
            {isSender
              ? users[receiverID]?.displayUsername
              : users[senderID]?.displayUsername}
          </span>
          <span className="truncate text-font-muted text-sm">
            {isSender ? users[receiverID]?.username : users[senderID]?.username}
          </span>
        </div>
      </div>
      <div className="flex gap-x-4">
        {!isSender && (
          <IconBtn
            icon="check"
            iconSize="base"
            className="hover:text-cst-green-300"
            onClick={() => acceptFriendInvite(inviteID, senderID, receiverID)}
          />
        )}
        <IconBtn
          icon="close"
          iconSize="base"
          className="hover:text-error-200"
          onClick={() => rejectFriendInvite(inviteID)}
        />
      </div>
    </li>
  );
}
