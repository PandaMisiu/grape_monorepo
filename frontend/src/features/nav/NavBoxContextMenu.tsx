import { confirmDialog } from "@features/confirm-dialog/confirmThunk";
import ContextMenuItem from "@features/context-menu/ContextMenuItem";
import { leaveServer } from "@services/membersService";
import { AppDispatch } from "@store/store";
import { useDispatch } from "react-redux";

type PropTypes = {
  setPos: (pos: { x: number; y: number } | null) => void;
  serverID: string;
};
export default function NavBoxContextMenu({ setPos, serverID }: PropTypes) {
  const dispatch = useDispatch<AppDispatch>();

  async function handleLeaveServer() {
    setPos(null);
    const confirmed = await dispatch(
      confirmDialog({
        message: "Do you want to leave this server?",
      })
    );
    if (confirmed) {
      await leaveServer(serverID, dispatch);
      setPos(null);
    }
  }

  return (
    <ul className="flex flex-col z-150">
      <ContextMenuItem
        label={"Leave server"}
        onClick={handleLeaveServer}
        className="!text-error-400 !hover:text-error-300"
      />
    </ul>
  );
}
