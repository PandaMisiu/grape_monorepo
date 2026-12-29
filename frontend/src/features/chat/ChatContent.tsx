import { useEffect, useRef } from "react";
import ServerMessage from "./ServerMessage";
import MessageFallback from "@components/fallbacks/MessageFallback";
import { ChatMessageType } from "@custom-types/types";
import { format, isSameDay, isToday, isYesterday } from "date-fns";
import PrivateMessage from "./PrivateMessage";

type PropTypes = {
  messageList: Array<ChatMessageType>;
  isServer: boolean;
  isLoading: boolean;
};

function formatDateLabel(date: Date) {
  if (isToday(date)) return "Today";
  if (isYesterday(date)) return "Yesterday";
  return format(date, "MMMM d, yyyy");
}

export default function ChatContent({
  messageList,
  isServer,
  isLoading,
}: PropTypes) {
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const chatContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messageList]);

  if (isLoading) {
    return (
      <div className="p-2 flex-1 flex flex-col overflow-y-auto">
        {Array.from({ length: 7 }).map((_, i) => (
          <MessageFallback key={i} />
        ))}
      </div>
    );
  }

  return (
    <div
      ref={chatContainerRef}
      className="p-2 flex flex-col overflow-y-auto gap-y-2 flex-1 min-w-0"
    >
      {messageList.length === 0 ? (
        <div className="font-nunito text-lg text-font-primary font-bold flex justify-center items-center h-full">
          No messages...
        </div>
      ) : (
        <>
          {isServer
            ? messageList.map((message, index) => {
                const currentDate = new Date(message.createdAt);
                const previousDate =
                  index > 0 ? new Date(messageList[index - 1].createdAt) : null;

                const showDateSeparator =
                  index === 0 || !isSameDay(currentDate, previousDate!);

                return (
                  <div key={message.messageID}>
                    {showDateSeparator && (
                      <div className="font-nunito select-none text-center text-font-muted text-sm py-2 italic">
                        {formatDateLabel(currentDate)}
                      </div>
                    )}
                    <ServerMessage message={message} />
                  </div>
                );
              })
            : messageList.map((message, index) => {
                const currentDate = new Date(message.createdAt);
                const previousDate =
                  index > 0 ? new Date(messageList[index - 1].createdAt) : null;

                const showDateSeparator =
                  index === 0 || !isSameDay(currentDate, previousDate!);

                return (
                  <div key={message.messageID}>
                    {showDateSeparator && (
                      <div className="font-nunito select-none text-center text-font-muted text-sm py-2 italic">
                        {formatDateLabel(currentDate)}
                      </div>
                    )}
                    <PrivateMessage message={message} />
                  </div>
                );
              })}
        </>
      )}
      <div ref={chatEndRef} />
    </div>
  );
}
