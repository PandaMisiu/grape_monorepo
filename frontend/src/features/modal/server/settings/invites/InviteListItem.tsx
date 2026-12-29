import IconBtn from "@components/buttons/IconBtn";
import UserAvatar from "@components/general/UserAvatar";
import { Invite } from "@custom-types/types";
import { addNotification, RootState } from "@store/store";
import { formatDDmmYYYY_HHMM } from "@utils/dateFormatter";
import { useDispatch, useSelector } from "react-redux";

export default function InviteListItem(invite: Invite) {
  const { users } = useSelector((state: RootState) => state.userRegistry);
  const dispatch = useDispatch();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(invite.code);
      dispatch(
        addNotification({
          type: "success",
          message: "Copied!",
        })
      );
    } catch {
      dispatch(
        addNotification({
          type: "error",
          message: "Failed to copy",
        })
      );
    }
  };

  return (
    <li
      key={invite.inviteID}
      className="w-full font-nunito p-3 flex items-center justify-between bg-cst-gray-800 rounded-md max-lg:flex-col gap-y-4"
    >
      <div className="w-full flex max-lg:justify-start items-center max-md:flex-col max-md:gap-y-4">
        <div className="flex gap-x-3">
          <UserAvatar size={"medium"} userID={invite.createdBy} />
          <div className="flex flex-col min-w-36 justify-center">
            <span className="text-font-secondary text-md truncate font-bold">
              {users[invite.createdBy]?.displayUsername || "Unknown User"}
            </span>
            <span className="text-font-muted truncate text-sm">
              {users[invite.createdBy]?.username || "Unknown User"}
            </span>
          </div>
        </div>
        <div className="min-w-30 flex items-center justify-center flex-col">
          <span className="text-font-muted text-sm">CODE</span>
          <span
            className="font-bold text-cst-green-400 cursor-pointer hover:underline"
            onClick={handleCopy}
          >
            {invite.code}
          </span>
        </div>
      </div>
      <div className="w-full flex flex-col gap-y-2 max-lg:flex-row-reverse max-lg:items-center max-lg:justify-start">
        <div className="flex justify-end">
          <IconBtn icon="delete" className="hover:text-error-200" />
        </div>
        <div className="flex gap-x-2 text-font-muted text-sm min-w-40">
          <span>exp:</span>
          <span className="text-font-secondary font-bold">
            {invite.expiresAt
              ? formatDDmmYYYY_HHMM(invite.expiresAt)
              : "infinite"}
          </span>
        </div>
      </div>
    </li>
  );
}
