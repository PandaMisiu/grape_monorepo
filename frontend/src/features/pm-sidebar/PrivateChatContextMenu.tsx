import { confirmDialog } from "@features/confirm-dialog/confirmThunk";
import ContextMenuItem from "@features/context-menu/ContextMenuItem";
import { removeFriend } from "@services/friendsService";
import { AppDispatch } from "@store/store";
import { useDispatch } from "react-redux";

type PropTypes = {
  setPos: (pos: { x: number; y: number } | null) => void;
  friendshipID: string;
};
export default function PrivateChatContextMenu({
  setPos,
  friendshipID,
}: PropTypes) {
  const dispatch = useDispatch<AppDispatch>();

  async function handleRemoveFriend() {
    setPos(null);
    const confirmed = await dispatch(
      confirmDialog({
        message: "Do you want to remove this friend?",
      })
    );
    if (confirmed) {
      await removeFriend(friendshipID);
    }
  }

  return (
    <ul className="flex flex-col z-150">
      <ContextMenuItem
        label={"Remove friend"}
        onClick={handleRemoveFriend}
        className="!text-error-400 !hover:text-error-300"
      />
    </ul>
  );
}
