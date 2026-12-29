type PropTypes = {
  label: string;
  onClick?: (e: React.MouseEvent) => void;
  className?: string;
};

export default function ContextMenuItem({
  label,
  onClick,
  className,
}: PropTypes) {
  return (
    <li
      onClick={onClick}
      className={`py-2 px-4 font-nunito font-semibold cursor-pointer hover:bg-cst-gray-600 rounded-sm text-font-muted hover:text-font-primary tranistion-all ${className}`}
    >
      {label}
    </li>
  );
}
