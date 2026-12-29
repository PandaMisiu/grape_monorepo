import { useState } from "react";
import ChannelAnchor from "./ChannelAnchor";
import { useDispatch } from "react-redux";
import IconBtn from "@components/buttons/IconBtn";
import { ChannelListElement, ServerPermissionsEnum } from "@custom-types/types";
import { modalActions } from "@store/store";
import PermissionChecker from "@features/auth/PermissionChecker";
import { DragItem } from "./ChannelsContainer";

type PropTypes = {
  groupID: string;
  groupName: string;
  channels: Array<ChannelListElement>;
  draggable?: boolean;
  index?: number;
  dragItem?: React.MutableRefObject<DragItem | null>;
  draggedOverItem?: React.MutableRefObject<DragItem | null>;
  handleSort?: () => void;
};

export default function ChannelGroup({
  groupID,
  groupName,
  channels,
  draggable,
  index,
  dragItem,
  draggedOverItem,
  handleSort,
}: PropTypes) {
  const [isOpen, setIsOpen] = useState(true);
  const [isHovering, setIsHovering] = useState(false);
  const dispatch = useDispatch();

  function handleOpen() {
    setIsOpen((isOpen) => !isOpen);
  }

  return (
    <div id={groupID} className="w-full font-nunito cursor-pointer">
      <div
        className="hover:text-font-secondary transition text-font-muted font-medium mb-1 truncate flex items-center justify-between min-h-8 relative z-50"
        onClick={handleOpen}
        draggable={draggable}
        onDragStart={() => {
          if (dragItem && typeof index === "number") {
            dragItem.current = { type: "GROUP", groupID, index };
          }
        }}
        onDragEnter={() => {
          if (draggedOverItem && typeof index === "number") {
            draggedOverItem.current = { type: "GROUP", groupID, index };
          }
        }}
        onDragEnd={() => {
          if (handleSort) {
            handleSort();
          }
        }}
        onDragOver={(e) => e.preventDefault()}
        onMouseOver={() => setIsHovering(true)}
        onMouseOut={() => setIsHovering(false)}
      >
        <div className="flex items-center truncate mr-3">
          {isOpen ? (
            <span className="material-symbols-outlined !text-lg">
              keyboard_arrow_down
            </span>
          ) : (
            <span className="material-symbols-outlined !text-lg">
              chevron_right
            </span>
          )}
          <span className="ml-2 text-sm">{groupName}</span>
        </div>
        <div>
          {isHovering && (
            <PermissionChecker
              permission={ServerPermissionsEnum.MANAGE_CHANNELS}
            >
              <IconBtn
                icon="add"
                iconSize="lg"
                onClick={(e) => {
                  e.stopPropagation();
                  dispatch(
                    modalActions.openModal({
                      modalType: "createChannel",
                      id: groupID,
                    })
                  );
                  setIsHovering(false);
                }}
                className="pr-3 relative z-20"
              />
            </PermissionChecker>
          )}
        </div>
      </div>
      {isOpen && (
        <div className="w-full flex flex-col gap-y-0.5">
          {[...channels].filter(Boolean).map((channel, channelIndex) => (
            <ChannelAnchor
              key={channel.channelID}
              channelID={channel.channelID}
              groupID={groupID}
              name={channel.channelName}
              type={channel.channelType}
              draggable={draggable}
              index={channelIndex}
              dragItem={dragItem}
              draggedOverItem={draggedOverItem}
              handleSort={handleSort}
            />
          ))}
        </div>
      )}
    </div>
  );
}
