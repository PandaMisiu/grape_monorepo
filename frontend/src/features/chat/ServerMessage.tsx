import IconBtn from "@components/buttons/IconBtn";
import UserAvatar from "@components/general/UserAvatar";
import { ChatMessageType, ServerPermissionsEnum } from "@custom-types/types";
import { hasPermission } from "@features/modal/server/settings/roles/permissionUtils";
import { getMembersMaxPosition } from "@services/membersService";
import { deleteChannelMessage } from "@services/messageService";
import { modalActions, RootState } from "@store/store";
import { isToday, formatHHMM, formatDDmmYYYY_HHMM } from "@utils/dateFormatter";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";

type PropTypes = {
  message: ChatMessageType;
};

function formatMessageContent(content: string) {
  return content.split("\n").map((str, index) => (
    <span key={index}>
      {str}
      <br />
    </span>
  ));
}

export default function ServerMessage({ message }: PropTypes) {
  const { serverID, channelID } = useParams();
  const dispatch = useDispatch();
  const { users } = useSelector((state: RootState) => state.userRegistry);
  const { userID } = useSelector((state: RootState) => state.auth);
  const { userPermissions, userMaxPosition, roles, members, ownerID } =
    useSelector((state: RootState) => state.server[serverID!]);
  const [isHovering, setIsHovering] = useState(false);

  const canDeleteMessage = hasPermission(
    ServerPermissionsEnum.DELETE_MESSAGES,
    userPermissions
  );

  const senderID = message.userID;
  const { messageID, createdAt, editedAt, content } = message;
  const member = members?.find((m) => m.userID === senderID);
  const memberMaxPosition = getMembersMaxPosition(member!, roles);
  const canManageUser = userMaxPosition < memberMaxPosition;
  const isOwnerUser = userID === ownerID;
  const isSenderOwner = senderID === ownerID;
  const isOwnMessage = senderID === userID;

  const canDelete =
    isOwnMessage ||
    (isOwnerUser && !isSenderOwner) ||
    (!isOwnerUser && !isSenderOwner && canDeleteMessage && canManageUser);

  return (
    <div
      className="w-full bg-transparent hover:bg-cst-gray-600 text-text-primary py-3 flex font-nunito text-font-secondary relative gap-x-2"
      onMouseOver={() => setIsHovering(true)}
      onMouseOut={() => setIsHovering(false)}
    >
      <div className="flex-shrink-0 w-12 flex justify-center ml-2">
        <UserAvatar
          label={users[senderID]?.displayUsername.charAt(0)}
          size={"medium"}
          userID={senderID}
        />
      </div>
      <div className="w-full flex flex-col overflow-x-hidden">
        <div className="flex gap-x-2 items-center">
          <span className="font-bold">
            {member && member.serverUsername
              ? member.serverUsername
              : users[senderID]?.displayUsername}
          </span>
          <span className="text-font-muted font-bold text-xs">
            {isToday(createdAt)
              ? formatHHMM(createdAt)
              : formatDDmmYYYY_HHMM(createdAt)}
          </span>
          {editedAt && (
            <span className="font-semibold text-xs text-font-muted">
              EDITED
            </span>
          )}
        </div>
        <div
          className="pr-12 flex-1"
          style={{
            whiteSpace: "pre-wrap",
            overflowWrap: "anywhere",
            wordBreak: "break-word",
          }}
        >
          {formatMessageContent(content)}
        </div>
      </div>
      {isHovering && (
        <div className="absolute top-1 right-1 flex">
          {senderID === userID && (
            <IconBtn
              icon="edit"
              className="hover:text-cst-green-500"
              onClick={() => {
                dispatch(
                  modalActions.openModal({
                    modalType: "editMessage",
                    id: messageID,
                    extraPayload: {
                      messageID,
                      content,
                      destination: channelID,
                      channelOrPM: "channel",
                    },
                  })
                );
              }}
            />
          )}

          {canDelete && (
            <IconBtn
              icon="delete"
              className="hover:text-error-500"
              onClick={() =>
                deleteChannelMessage(messageID, channelID!, serverID!)
              }
            />
          )}
        </div>
      )}
    </div>
  );
}
