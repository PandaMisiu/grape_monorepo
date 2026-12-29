import PrimaryBtn from "@components/buttons/PrimaryBtn";
import UserAvatar from "@components/general/UserAvatar";
import { unbanMember } from "@services/membersService";
import { addNotification, RootState } from "@store/store";
import { formatDDmmYYYY_HHMM } from "@utils/dateFormatter";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";

type PropTypes = {
  banID: string;
  userID: string;
  serverID: string;
  bannedBy: string;
  bannedAt: string;
};

export default function BanListItem({
  banID,
  userID,
  serverID,
  bannedBy,
  bannedAt,
}: PropTypes) {
  const dispatch = useDispatch();
  const { users } = useSelector((state: RootState) => state.userRegistry);
  const [isPressed, setIsPressed] = useState(false);

  async function handleUnbanMember() {
    try {
      setIsPressed(true);
      await unbanMember(banID, serverID, userID, dispatch);
      dispatch(
        addNotification({
          type: "success",
          message: "User unbanned successfully.",
        })
      );
    } catch {
      dispatch(
        addNotification({ type: "error", message: "Could not unban the user." })
      );
    } finally {
      setIsPressed(false);
    }
  }

  return (
    <li
      key={banID}
      className="w-full font-nunito p-3 flex items-center justify-between bg-cst-gray-800 rounded-md min-h-20 max-lg:flex-col max-lg:gap-y-4"
    >
      <div className="flex gap-x-3 items-center justify-start w-full">
        <UserAvatar size={"medium"} userID={userID} />
        <div className="flex flex-col min-w-36 justify-center">
          <span className="text-font-secondary text-md truncate font-bold">
            {users[userID]?.displayUsername || "Unknown User"}
          </span>
          <span className="text-font-muted truncate text-sm">
            {users[userID]?.username || "Unknown User"}
          </span>
        </div>
      </div>
      <div className="flex flex-col gap-y-2 flex-1 items-end w-full">
        <div className="flex justify-end w-full">
          <PrimaryBtn
            name={"Unban"}
            className="max-h-8 !py-1 px-3 w-full"
            disabled={isPressed}
            onClick={handleUnbanMember}
          />
        </div>
        <div className="flex gap-x-2 text-font-muted text-sm">
          <span>BY:</span>
          <span className="text-font-secondary font-bold">
            {users[bannedBy]?.displayUsername || "Unknown User"}
          </span>
        </div>
        <div className="flex gap-x-2 text-font-muted text-sm">
          <span>AT</span>
          <span className="text-font-secondary font-bold">
            {bannedAt ? formatDDmmYYYY_HHMM(bannedAt) : "infinite"}
          </span>
        </div>
      </div>
    </li>
  );
}
