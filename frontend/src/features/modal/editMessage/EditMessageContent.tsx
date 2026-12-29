import PrimaryBtn from "@components/buttons/PrimaryBtn";
import { editMessage } from "@services/messageService";
import { modalActions } from "@store/store";
import { useState } from "react";
import { useDispatch } from "react-redux";

type PropTypes = {
  messageID: string;
  content: string;
  destination: string;
  channelOrPM: "channel" | "pm";
};

export default function EditMessageContent({
  messageID,
  content,
  destination,
  channelOrPM,
}: PropTypes) {
  const [messageContent, setMessageContent] = useState(content);
  const dispatch = useDispatch();

  function handleCancel(
    event: React.MouseEvent<HTMLButtonElement, MouseEvent>
  ) {
    event.preventDefault();
    dispatch(modalActions.closeModal());
  }

  async function handleSaveEdit(
    event:
      | React.MouseEvent<HTMLButtonElement, MouseEvent>
      | React.KeyboardEvent<HTMLTextAreaElement>
  ) {
    event.preventDefault();
    await editMessage(messageID, destination, messageContent, channelOrPM);
    dispatch(modalActions.closeModal());
  }

  return (
    <div className="font-nunito text-font-primary flex w-full h-full flex-col gap-y-3">
      <textarea
        id={messageID}
        className={`h-full flex-1 bg-cst-gray-600 rounded-lg p-3 pl-4 placeholder-font-muted text-font-secondary focus-visible:outline-none font-nunito resize-none mx-2.5`}
        value={messageContent}
        onChange={(event: React.ChangeEvent<HTMLTextAreaElement>) =>
          setMessageContent(event.target.value)
        }
        onKeyDown={(event: React.KeyboardEvent<HTMLTextAreaElement>) => {
          if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            if (messageContent.trim() === "") return;
            if (messageContent.trim() === content) return;
            handleSaveEdit(event);
            setMessageContent("");
          }
        }}
      />
      <div className="flex gap-x-2 w-full p-2">
        <PrimaryBtn
          name="Cancel"
          className="bg-error-500 flex-1 hover:bg-error-700"
          onClick={handleCancel}
        />
        <PrimaryBtn name="Save" className="flex-1" onClick={handleSaveEdit} />
      </div>
    </div>
  );
}
