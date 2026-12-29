import { RootState, toggleSidePanel } from "@store/store";
import { useDispatch, useSelector } from "react-redux";
import IconBtn from "./IconBtn";

export default function HamburgerBtn() {
  const dispatch = useDispatch();
  const { sidePanelOpen } = useSelector((state: RootState) => state.ui);

  return (
    <>
      {sidePanelOpen ? (
        <IconBtn
          icon="chevron_left"
          className="md:hidden text-font-muted hover:text-font-primary"
          onClick={() => dispatch(toggleSidePanel())}
        />
      ) : (
        <IconBtn
          icon="menu"
          className="md:hidden text-font-muted hover:text-font-primary"
          onClick={() => dispatch(toggleSidePanel())}
        />
      )}
    </>
  );
}
