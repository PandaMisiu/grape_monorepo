import { toggleSidePanel } from "@store/store";
import { useDispatch } from "react-redux";
import IconBtn from "./IconBtn";

export default function CloseHamburgerBtn() {
  const dispatch = useDispatch();
  return (
    <IconBtn
      icon="chevron_left"
      className="md:hidden text-font-muted hover:text-font-primary"
      onClick={() => dispatch(toggleSidePanel())}
    />
  );
}
