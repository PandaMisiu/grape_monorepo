import { useSelector } from "react-redux";
import { RootState } from "@store/store";

export default function SidePanelWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const open = useSelector((state: RootState) => state.ui.sidePanelOpen);

  return (
    <aside
      className={`
        bg-cst-gray-600 h-full transition-all duration-300 
        ${open ? "w-[300px] max-sm:w-[240px]" : "w-0"} 
        overflow-hidden fixed md:static top-0 left-0 z-50
      `}
    >
      {open && children}
    </aside>
  );
}
