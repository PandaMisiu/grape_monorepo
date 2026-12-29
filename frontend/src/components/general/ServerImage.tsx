import { useState } from "react";
import Icon from "./Icon";

type PropTypes = {
  serverID: string | undefined;
  editable?: boolean;
  size: "icon" | "image";
  onClick?: () => void;
  children?: React.ReactNode;
  className?: string;
};

export default function ServerImage({
  serverID,
  size,
  editable = false,
  onClick,
  children,
  className,
}: PropTypes) {
  const [isHovering, setIsHovering] = useState(false);

  const fallback =
    "https://res.cloudinary.com/dubn29zlf/image/upload/v1756212759/default_ugphvh.jpg";

  const url = serverID
    ? `https://res.cloudinary.com/dubn29zlf/image/upload/servers/${serverID}.jpg`
    : fallback;

  return (
    <div
      onClick={onClick}
      onMouseOver={() => setIsHovering(true)}
      onMouseOut={() => setIsHovering(false)}
      className={`object-fill ${size === "icon" && "h-[48px]"} ${
        size === "image" && "h-40"
      } aspect-square rounded-full flex justify-center items-center relative ${
        editable && "cursor-pointer"
      } ${className}`}
      style={{
        backgroundImage: `url(${url}), url(${fallback})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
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

      {children}
    </div>
  );
}
