import { setSidePanelOpen } from "@store/store";
import { useEffect } from "react";
import { useDispatch } from "react-redux";

export default function useAutoCollapseSidePanel() {
  const dispatch = useDispatch();

  useEffect(() => {
    function handleResize() {
      if (window.innerWidth < 768) {
        dispatch(setSidePanelOpen(false));
      } else {
        dispatch(setSidePanelOpen(true));
      }
    }
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [dispatch]);
}
