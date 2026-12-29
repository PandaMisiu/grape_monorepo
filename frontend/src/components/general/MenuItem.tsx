type PropTypes = {
  onClick?: () => void;
  selected?: boolean;
  className?: string;
  children: React.ReactNode;
};

export default function MenuItem({
  onClick,
  selected,
  children,
  className,
}: PropTypes) {
  return (
    <li
      onClick={onClick}
      className={`p-2 select-none rounded-sm cursor-pointer font-nunito ${className} ${
        selected
          ? "bg-cst-green-500 text-font-primary"
          : "text-font-muted hover:text-font-primary hover:bg-cst-green-600 transition"
      }`}
    >
      {children}
    </li>
  );
}
