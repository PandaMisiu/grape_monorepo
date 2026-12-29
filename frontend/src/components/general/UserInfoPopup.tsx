import { useSelector } from "react-redux";
import UserAvatar from "./UserAvatar";
import { RootState } from "@store/store";

type PropTypes = {
  userID: string;
};

export default function UserInfoPopup({ userID }: PropTypes) {
  const { users } = useSelector((state: RootState) => state.userRegistry);

  const user = users[userID];

  if (!user) return;

  return (
    <div
      draggable={true}
      className="fixed -bottom-10 z-100 bg-cst-gray-750 p-4 font-nunito rounded-sm w-[240px]"
    >
      <div className="flex gap-x-2">
        <UserAvatar size={"medium"} userID={userID} />
        <div className="flex flex-col truncate">
          <span className="text-font-primary font-semibold">
            {user.displayUsername}
          </span>
          <span className="text-font-muted">{user.username}</span>
        </div>
      </div>
    </div>
  );
}
