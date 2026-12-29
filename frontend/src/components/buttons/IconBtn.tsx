import { FontSize } from "@custom-types/types";

type PropTypes = {
  onClick?: (e: React.MouseEvent<HTMLElement>) => void;
  icon?: string;
  iconSize?: FontSize;
  className?: string;
  iconStyling?: string;
};

export default function IconBtn({
  icon,
  iconSize,
  className,
  onClick,
  iconStyling,
}: PropTypes) {
  return (
    <button
      className={`cursor-pointer flex items-center justify-center aspect-square transition ${className}`}
      onClick={onClick}
    >
      {icon && (
        <span
          className={`material-symbols-outlined transition !text-${iconSize} ${iconStyling}`}
        >
          {icon}
        </span>
      )}
    </button>
  );
}
