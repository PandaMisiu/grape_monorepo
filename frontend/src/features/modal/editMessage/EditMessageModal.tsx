import ModalTitle from "../general/ModalTitle";
import EditMessageContent from "./EditMessageContent";

type PropTypes = {
  messageID: string;
  content: string;
  destination: string;
  channelOrPM: "channel" | "pm";
};

export default function EditMessageModal({
  messageID,
  content,
  destination,
  channelOrPM,
}: PropTypes) {
  return (
    <>
      <ModalTitle name={"Edit Message"} />
      <div className="p-3 flex flex-col justify-center items-center min-w-[400px] min-h-[400px] h-[400px]">
        <EditMessageContent
          messageID={messageID}
          content={content}
          destination={destination}
          channelOrPM={channelOrPM}
        />
      </div>
    </>
  );
}
