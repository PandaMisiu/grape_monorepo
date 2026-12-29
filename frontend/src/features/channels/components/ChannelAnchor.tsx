import { useDispatch, useSelector } from "react-redux";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import IconBtn from "@components/buttons/IconBtn";
import Icon from "@components/general/Icon";
import { ChannelType, ServerPermissionsEnum } from "@custom-types/types";
import {
  RootState,
  serverActions,
  modalActions,
  setSidePanelOpen,
} from "@store/store";
import { getWebSocket, subscribeChannel } from "@features/ws/webSocketService";
import PermissionChecker from "@features/auth/PermissionChecker";
import { DragItem } from "./ChannelsContainer";
import ContextMenu from "@features/context-menu/ContextMenu";
import ChannelAnchorContextMenu from "../ChannelAnchorContextMenu";
import { hasPermission } from "@features/modal/server/settings/roles/permissionUtils";
import { createPortal } from "react-dom";
import useWindowWidth from "@hooks/useWindowWidth";

type PropTypes = {
  channelID: string;
  groupID: string | undefined;
  type: ChannelType;
  name: string;
  draggable?: boolean;
  index?: number;
  dragItem?: React.MutableRefObject<DragItem | null>;
  draggedOverItem?: React.MutableRefObject<DragItem | null>;
  handleSort?: () => void;
};

export default function ChannelAnchor({
  channelID,
  groupID,
  type,
  name,
  draggable,
  index,
  dragItem,
  draggedOverItem,
  handleSort,
}: PropTypes) {
  const dispatch = useDispatch();
  const [isHovering, setIsHovering] = useState(false);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const { serverID } = useParams();

  const { selectedChannelID, userPermissions } = useSelector(
    (state: RootState) => state.server[serverID!]
  );

  const width = useWindowWidth();

  const { channels } = useSelector((state: RootState) => state.voice);
  const { userID } = useSelector((state: RootState) => state.auth);
  const isSelected = selectedChannelID === channelID;
  const channel = channels.find((c) => c.channelID === channelID);
  const hasUserCount = channel?.userCount != null;

  function handleChannelClick() {
    if (!serverID) return;

    dispatch(
      serverActions.setSelectedChannel({
        serverID: serverID,
        channelID: channelID,
      })
    );

    if (width < 768) dispatch(setSidePanelOpen(false));
  }

  function handleOpenChannelEditor(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    dispatch(
      modalActions.openModal({
        modalType: "editChannel",
        id: channelID,
        extraPayload: { groupID: groupID },
      })
    );
  }

  const canManageChannels = hasPermission(
    ServerPermissionsEnum.MANAGE_CHANNELS,
    userPermissions
  );

  useEffect(() => {
    if (!channelID) return;

    const interval = setInterval(() => {
      const ws = getWebSocket();
      if (ws && ws.readyState === WebSocket.OPEN && type === "TEXT") {
        subscribeChannel(channelID, userID);
        clearInterval(interval);
      }
    }, 300);

    return () => clearInterval(interval);
  }, [channelID, type, userID]);

  return (
    <li
      className={`cursor-pointer w-full text-font-muted h-9 pl-3 pr-3 flex items-center rounded-sm active:bg-cst-gray-550 ${
        !isSelected &&
        "hover:bg-cst-gray-600 hover:text-font-secondary transition"
      } ${isSelected && "text-font-primary bg-cst-gray-525"} relative z-50`}
      onMouseOver={() => !pos && setIsHovering(true)}
      onMouseOut={() => !pos && setIsHovering(false)}
      onClick={handleChannelClick}
      draggable={draggable}
      onDragStart={() => {
        if (dragItem && typeof index === "number") {
          dragItem.current = { type: "CHANNEL", groupID: groupID!, index };
        }
      }}
      onDragEnter={() => {
        if (draggedOverItem && typeof index === "number") {
          draggedOverItem.current = {
            type: "CHANNEL",
            groupID: groupID!,
            index,
          };
        }
      }}
      onDragOver={(e) => e.preventDefault()}
      onDragEnd={() => handleSort?.()}
      onContextMenu={(e) => {
        e.preventDefault();
        setPos({ x: e.pageX, y: e.pageY });
        setIsHovering(false);
      }}
    >
      {pos &&
        canManageChannels &&
        createPortal(
          <ContextMenu
            pos={pos}
            setPos={setPos}
            menu={
              <ChannelAnchorContextMenu
                setPos={setPos}
                channelID={channelID}
                openChannelEditor={handleOpenChannelEditor}
              />
            }
          >
            {null}
          </ContextMenu>,
          document.getElementById("server-root")!
        )}
      <div className="truncate w-full flex justify-between items-center">
        <div className="flex gap-x-2 items-center">
          {type === "TEXT" ? (
            <Icon className="!text-xl">tag</Icon>
          ) : (
            <Icon className="!text-xl">volume_up</Icon>
          )}
          <span>{name}</span>
          <span className="font-nunito text-xs text-font-muted text-center ml-2 font-bold">
            {hasUserCount && channel.userCount}
            {hasUserCount && channel.userCount === 1 && <span> user</span>}
            {hasUserCount && channel.userCount !== 1 && <span> users</span>}
          </span>
        </div>
        <div className="flex items-center">
          {isHovering && (
            <PermissionChecker
              permission={ServerPermissionsEnum.MANAGE_CHANNELS}
            >
              <IconBtn
                icon="settings"
                iconSize="lg"
                onClick={handleOpenChannelEditor}
              />
            </PermissionChecker>
          )}
        </div>
      </div>
    </li>
  );
}
