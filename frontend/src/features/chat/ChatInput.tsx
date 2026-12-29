import { ServerPermissionsEnum } from "@custom-types/types";
import { hasPermission } from "@features/modal/server/settings/roles/permissionUtils";
import { RootState } from "@store/store";
import { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import data from "@emoji-mart/data";
import Picker from "@emoji-mart/react";
import Icon from "@components/general/Icon";
import { createPortal } from "react-dom";

type PropTypes = {
  isServer: boolean;
  sendMessage: (content: string) => void;
};

export default function ChatInput({ isServer, sendMessage }: PropTypes) {
  const [messageContent, setMessageContent] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { serverID } = useParams();
  const { userPermissions } = useSelector(
    (state: RootState) => state.server[serverID!] || []
  );
  const [showPicker, setShowPicker] = useState(false);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const addEmoji = (emoji: any) => {
    setMessageContent((prev) => prev + emoji.native);
    setShowPicker(false);
    textareaRef.current?.focus();
  };

  let canChat;

  if (isServer) {
    canChat = hasPermission(
      ServerPermissionsEnum.SEND_MESSAGES,
      userPermissions
    );
  } else {
    canChat = true;
  }

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [messageContent]);

  return (
    <>
      {showPicker &&
        createPortal(
          <div
            className="h-dvh w-dvw fixed inset-0 backdrop-brightness-50 z-100"
            onClick={() => setShowPicker(false)}
          />,
          document.body
        )}
      <textarea
        ref={textareaRef}
        placeholder={`${canChat ? "express yourself..." : "No permission"}`}
        className={`max-h-[50%] min-h-12 bg-cst-gray-600 rounded-lg p-3 pl-4 pr-11 placeholder-font-muted text-font-secondary focus-visible:outline-none font-nunito resize-none mx-2.5 ${
          !canChat && "cursor-not-allowed"
        }`}
        value={messageContent}
        rows={1}
        disabled={!canChat}
        onChange={(event: React.ChangeEvent<HTMLTextAreaElement>) =>
          setMessageContent(event.target.value)
        }
        onKeyDown={(event: React.KeyboardEvent<HTMLTextAreaElement>) => {
          if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            if (messageContent.trim() === "") return;
            sendMessage(messageContent);
            setMessageContent("");
          }
        }}
      />
      <button
        type="button"
        className="absolute right-12 bottom-5.5"
        onClick={() => {
          sendMessage(messageContent);
          setMessageContent("");
        }}
      >
        <Icon className="text-font-muted hover:text-font-primary transition-all">
          send
        </Icon>
      </button>
      <button
        type="button"
        className="absolute right-5 bottom-5.5"
        onClick={() => setShowPicker((v) => !v)}
      >
        <Icon className="text-font-muted hover:text-font-primary transition-all">
          mood
        </Icon>
      </button>
      {showPicker && (
        <div className="absolute bottom-12 right-2 z-150">
          <Picker data={data} onEmojiSelect={addEmoji} theme="dark" />
        </div>
      )}
    </>
  );
}
