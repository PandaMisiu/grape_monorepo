type PropTypes = {
  className?: string;
};
export default function VerticalLine({ className }: PropTypes) {
  return (
    <div
      className={`min-h-[1px] bg-cst-gray-800 w-full opacity-50 ${className}`}
    />
  );
}
