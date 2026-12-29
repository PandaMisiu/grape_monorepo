import ContextMenuItem from "@features/context-menu/ContextMenuItem";
import { modalActions } from "@store/store";
import { useDispatch } from "react-redux";

type PropTypes = {
  setPos: (pos: { x: number; y: number } | null) => void;
};
export default function ChannelContextMenu({ setPos }: PropTypes) {
  const dispatch = useDispatch();
  function handleCreateChannelGroup() {
    dispatch(modalActions.openModal({ modalType: "createChannelGroup" }));
    setPos(null);
  }

  function handleCreateChannel() {
    dispatch(modalActions.openModal({ modalType: "createChannel" }));
    setPos(null);
  }

  return (
    <ul className="flex flex-col">
      <ContextMenuItem
        label={"Create channel group"}
        onClick={handleCreateChannelGroup}
      />
      <ContextMenuItem label={"Create channel"} onClick={handleCreateChannel} />
    </ul>
  );
}
