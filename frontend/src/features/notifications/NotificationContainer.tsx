import { useDispatch, useSelector } from "react-redux";
import { useEffect } from "react";
import { clearNotification, RootState } from "@store/store";

export default function NotificationContainer() {
  const dispatch = useDispatch();
  const notification = useSelector(
    (state: RootState) => state.notifications.current
  );

  useEffect(() => {
    if (!notification || notification.type === "message") return;

    const timer = setTimeout(() => {
      dispatch(clearNotification());
    }, 3000);

    return () => clearTimeout(timer);
  }, [notification, dispatch]);

  if (!notification || notification.type === "message") return null;

  return (
    <div className="fixed top-12 left-1/2 -translate-x-1/2 min-w-96 text-center z-1000 font-nunito font-semibold text-sm rounded-sm ">
      <div
        className={`px-4 py-1 text-font-primary relative rounded-sm opacity-80 border-2  ${
          notification.type === "error"
            ? "bg-error-500 border-error-700"
            : notification.type === "success"
            ? "bg-cst-green-600 border-cst-green-800"
            : "bg-cst-gray-800 border-cst-gray-900"
        }`}
      >
        {notification.message}
      </div>
    </div>
  );
}
