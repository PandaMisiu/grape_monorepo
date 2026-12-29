import { Link } from "react-router-dom";

type SidePanelBtnProps = {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
};

export default function SidePanelBtn({
  children,
  className,
  onClick,
}: SidePanelBtnProps) {
  return (
    <Link
      to={"/channels/me"}
      onClick={onClick}
      className={`w-full h-13 border-none bg-transparent font-nunito text-font-primary flex justify-start items-center pl-5 font-bold text-lg rounded-lg hover:bg-cst-gray-600 active:bg-cst-gray-550 transition ${className}`}
    >
      {children}
    </Link>
  );
}
