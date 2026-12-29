import IconBtn from "@components/buttons/IconBtn";
import UserAvatar from "@components/general/UserAvatar";
import { RootState, clearNotification } from "@store/store";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

export default function MessageNotification() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const notification = useSelector(
    (state: RootState) => state.notifications.current
  );
  const { users } = useSelector((state: RootState) => state.userRegistry);

  useEffect(() => {
    if (!notification || notification.type !== "message") return;

    const timer = setTimeout(() => {
      dispatch(clearNotification());
    }, 4000);

    return () => clearTimeout(timer);
  }, [notification, dispatch]);

  function navigateToMessage() {
    if (notification && notification.destinationID) {
      navigate(`/channels/me/${notification.destinationID}`);
      dispatch(clearNotification());
    }
  }

  if (!notification || notification.type !== "message") return null;

  return (
    <div
      onClick={navigateToMessage}
      className="max-w-[300px] min-w-[300px] h-[100px] fixed right-4 bottom-4 bg-cst-gray-750 z-1000 rounded-md p-2 flex hover:bg-cst-gray-725 transition-all cursor-pointer font-nunito"
    >
      <IconBtn
        icon="close"
        onClick={(e) => {
          e.preventDefault();
          dispatch(clearNotification());
        }}
        className="absolute top-2 right-2 text-font-muted hover:text-font-secondary"
      />
      <div className="w-20 flex justify-center p-2 text-sm">
        <UserAvatar userID={notification?.userID} size={"medium"} />
      </div>
      <div className="w-full flex flex-col p-2 gap-y-2">
        <div className="flex-1">
          <div className="text-font-primary font-semibold">
            {users[notification?.userID || ""].displayUsername}
          </div>
        </div>
        <div className="flex-5 truncate text-font-muted italic w-full pr-14">
          {notification?.message}
        </div>
      </div>
    </div>
  );
}
