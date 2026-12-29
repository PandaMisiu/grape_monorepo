type PropTypes = {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  ref?: React.Ref<HTMLUListElement>;
};

export default function DropdownMenu({
  children,
  className,
  style,
  ref,
}: PropTypes) {
  return (
    <ul
      ref={ref}
      className={`absolute z-70 top-15 left-4 right-4 rounded-md flex flex-col bg-cst-gray-900 p-2 text-font-muted gap-y-1 overflow-y-auto font-nunito ${className}`}
      style={style}
    >
      {children}
    </ul>
  );
}
