import { Outlet, useOutletContext } from "react-router-dom";
import Modal from "@features/modal/general/Modal";
import VoiceCallMiniWindow from "@features/voice-comm/VoiceCallMiniWindow";
import MessageNotification from "@features/notifications/MessageNotification";

export default function RootChannels() {
  const { areServersFetched } = useOutletContext<{
    areServersFetched: boolean;
  }>();

  return (
    <>
      <Modal />
      <Outlet context={{ areServersFetched }} />
      <VoiceCallMiniWindow />
      <MessageNotification />
    </>
  );
}
