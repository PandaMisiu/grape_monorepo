import IconBtn from "@components/buttons/IconBtn";
import UserAvatar from "@components/general/UserAvatar";
import { ChatMessageType } from "@custom-types/types";
import { deletePrivateMessage } from "@services/messageService";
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

export default function PrivateMessage({ message }: PropTypes) {
  const dispatch = useDispatch();
  const { chatID } = useParams();
  const { users } = useSelector((state: RootState) => state.userRegistry);
  const { userID } = useSelector((state: RootState) => state.auth);
  const [isHovering, setIsHovering] = useState(false);

  const senderID = message.userID;
  const { messageID, createdAt, editedAt, content } = message;

  const isOwnMessage = senderID === userID;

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
        <div className="flex gap-x-2 items-center max-sm:flex-col max-sm:items-start">
          <span className="font-bold">{users[senderID]?.displayUsername}</span>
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
          {isOwnMessage && (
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
                      destination: chatID,
                      channelOrPM: "pm",
                    },
                  })
                );
              }}
            />
          )}

          {isOwnMessage && (
            <IconBtn
              icon="delete"
              className="hover:text-error-500"
              onClick={() => deletePrivateMessage(messageID, chatID!)}
            />
          )}
        </div>
      )}
    </div>
  );
}
