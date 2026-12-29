import { ChannelGroupType, ServerPermissionsEnum } from "@custom-types/types";
import ChannelGroup from "./ChannelGroup";
import { useEffect, useRef, useState } from "react";
import { hasPermission } from "@features/modal/server/settings/roles/permissionUtils";
import { RootState } from "@store/store";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import { reorderChannels } from "@services/channelService";
import ContextMenu from "@features/context-menu/ContextMenu";
import ChannelContextMenu from "./ChannelContextMenu";
import PermissionChecker from "@features/auth/PermissionChecker";

type PropTypes = {
  channels: Array<ChannelGroupType>;
};

export type DragItem = {
  type: "GROUP" | "CHANNEL";
  groupID: string;
  index: number;
};

export default function ChannelsContainer({ channels }: PropTypes) {
  const { serverID } = useParams();
  const dispatch = useDispatch();
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);

  const { userPermissions } = useSelector(
    (state: RootState) => state.server[serverID!]
  );

  const [draggableChannels, setDraggableChannels] = useState(channels);

  const dragItem = useRef<DragItem | null>(null);
  const draggedOverItem = useRef<DragItem | null>(null);

  const canManageChannels = hasPermission(
    ServerPermissionsEnum.MANAGE_CHANNELS,
    userPermissions
  );

  function handleSort() {
    if (!dragItem.current || !draggedOverItem.current) return;

    const from = dragItem.current;
    const to = draggedOverItem.current;

    const channelsClone = draggableChannels.map((g) => ({
      ...g,
      channels: [...g.channels],
    }));

    if (from.type === "GROUP" && to.type === "GROUP") {
      const [movedGroup] = channelsClone.splice(from.index, 1);
      channelsClone.splice(to.index, 0, movedGroup);
    } else if (from.type === "CHANNEL" && to.type === "CHANNEL") {
      const fromGroup = channelsClone.find((g) => g.groupID === from.groupID);
      const toGroup = channelsClone.find((g) => g.groupID === to.groupID);
      if (!fromGroup || !toGroup) return;

      const [movedChannel] = fromGroup.channels.splice(from.index, 1);
      toGroup.channels.splice(to.index, 0, movedChannel);
    } else if (from.type === "CHANNEL" && to.type === "GROUP") {
      const fromGroup = channelsClone.find((g) => g.groupID === from.groupID);
      const toGroup = channelsClone.find((g) => g.groupID === to.groupID);
      if (!fromGroup || !toGroup) return;

      const [movedChannel] = fromGroup.channels.splice(from.index, 1);
      toGroup.channels.push(movedChannel);
    } else {
      return;
    }

    setDraggableChannels(channelsClone);

    if (serverID) reorderChannels(serverID, channelsClone, dispatch);

    dragItem.current = null;
    draggedOverItem.current = null;
  }

  useEffect(() => {
    setDraggableChannels(() => {
      return [...channels]
        .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
        .map((group) => ({
          ...group,
          channels: [...group.channels].sort(
            (a, b) => (a.position ?? 0) - (b.position ?? 0)
          ),
        }));
    });
  }, [channels]);

  if (!draggableChannels) {
    return null;
  }

  return (
    <>
      <PermissionChecker permission={ServerPermissionsEnum.MANAGE_CHANNELS}>
        <ContextMenu
          pos={pos}
          setPos={setPos}
          menu={<ChannelContextMenu setPos={setPos} />}
        >
          <div className="absolute z-30 top-16 inset-2 bottom-22"></div>
        </ContextMenu>
      </PermissionChecker>

      {draggableChannels.slice().map((group: ChannelGroupType, index) => (
        <ChannelGroup
          key={group.groupID}
          groupID={group.groupID}
          groupName={group.groupName}
          channels={group.channels}
          draggable={canManageChannels}
          index={index}
          dragItem={dragItem}
          draggedOverItem={draggedOverItem}
          handleSort={handleSort}
        />
      ))}
    </>
  );
}
