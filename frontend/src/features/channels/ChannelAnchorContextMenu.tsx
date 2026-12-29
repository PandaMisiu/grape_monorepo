import { confirmDialog } from "@features/confirm-dialog/confirmThunk";
import ContextMenuItem from "@features/context-menu/ContextMenuItem";
import { deleteChannel } from "@services/channelService";
import { AppDispatch } from "@store/store";
import { useDispatch } from "react-redux";
import { useParams } from "react-router-dom";

type PropTypes = {
  setPos: (pos: { x: number; y: number } | null) => void;
  channelID: string;
  openChannelEditor: (e: React.MouseEvent) => void;
};
export default function ChannelAnchorContextMenu({
  setPos,
  channelID,
  openChannelEditor,
}: PropTypes) {
  const dispatch = useDispatch<AppDispatch>();
  const { serverID } = useParams();

  async function handleDeleteChannel() {
    setPos(null);
    const confirmed = await dispatch(
      confirmDialog({
        message: "Do you want to delete this channel?",
      })
    );
    if (confirmed) {
      await deleteChannel(serverID, channelID, dispatch);
    }
  }

  function handleEditChannel(e: React.MouseEvent) {
    openChannelEditor(e);
    setPos(null);
  }

  return (
    <ul className="flex flex-col z-150">
      <ContextMenuItem label={"Edit channel"} onClick={handleEditChannel} />
      <ContextMenuItem
        label={"Delete channel"}
        onClick={handleDeleteChannel}
        className="!text-error-400 !hover:text-error-300"
      />
    </ul>
  );
}
