type PropTypes = {
  type?: "button" | "submit" | "reset";
  name: string;
  className?: string;
  disabled?: boolean;
  onClick?: (
    event: React.MouseEvent<HTMLButtonElement, MouseEvent>
  ) => void | Promise<void>;
  ref?: React.Ref<HTMLButtonElement>;
};

export default function PrimaryBtn({
  type = "button",
  name,
  disabled,
  className,
  onClick,
  ref,
}: PropTypes) {
  return (
    <button
      disabled={disabled}
      type={type}
      onClick={onClick}
      ref={ref}
      className={`
        text-font-secondary font-nunito font-bold cursor-pointer bg-cst-green-600 rounded-sm px-6 py-2 h-11 shadow-md transition-all duration-200 ease-in-out hover:bg-cst-green-700 hover:shadow-lg active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center
        ${className}
      `}
    >
      {name}
    </button>
  );
}
