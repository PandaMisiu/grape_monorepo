import { useState } from "react";
import Icon from "./Icon";
import { useSelector } from "react-redux";
import { RootState } from "@store/store";

type PropTypes = {
  label?: string;
  userID: string | undefined;
  editable?: boolean;
  size: "xs" | "small" | "medium" | "large" | "xl" | "huge";
  onClick?: () => void;
};

export default function UserAvatar({
  userID,
  size,
  editable = false,
  onClick,
}: PropTypes) {
  const [isHovering, setIsHovering] = useState(false);
  const { users } = useSelector((state: RootState) => state.userRegistry);

  const sizeClass =
    size === "xs"
      ? "h-8"
      : size === "small"
      ? "h-10"
      : size === "medium"
      ? "h-12"
      : size === "large"
      ? "h-16"
      : size === "xl"
      ? "h-24"
      : "h-40";

  const fallback =
    "https://res.cloudinary.com/dubn29zlf/image/upload/v1756212759/default_ugphvh.jpg";

  const url = userID
    ? `https://res.cloudinary.com/dubn29zlf/image/upload/avatars/${userID}.jpg`
    : fallback;

  return (
    <div
      onClick={onClick}
      onMouseOver={() => setIsHovering(true)}
      onMouseOut={() => setIsHovering(false)}
      className={`${sizeClass} bg-cst-gray-500 aspect-square rounded-full flex justify-center items-center relative ${
        editable ? "cursor-pointer" : ""
      }`}
      style={{
        backgroundImage: `url(${url}), url(${fallback})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
      aria-label={users[userID ?? ""]?.displayUsername || ""}
    >
      {editable && (
        <div
          className={`
            absolute w-full h-full rounded-full flex justify-center items-center
            transition-all duration-300 ease-in-out
            ${
              isHovering
                ? "backdrop-blur-xs bg-black/20 opacity-100"
                : "backdrop-blur-0 bg-transparent opacity-0"
            }
          `}
        >
          <Icon className="cursor-pointer !text-4xl">edit</Icon>
        </div>
      )}
    </div>
  );
}
