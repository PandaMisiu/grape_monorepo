import { useCallback } from "react";
import { useDispatch } from "react-redux";
import { mediaActions } from "@store/store";
import { useVoice } from "@features/voice-comm/VoiceProvider";

export function useCallControls() {
  const dispatch = useDispatch();
  const { setChannel } = useVoice();

  const joinCall = useCallback(
    (channelID: string) => {
      setChannel(channelID);
      dispatch(mediaActions.setActiveConnection(true));
    },
    [dispatch, setChannel]
  );

  const leaveCall = useCallback(() => {
    dispatch(mediaActions.setActiveConnection(false));
    dispatch(mediaActions.setServerID(""));
    dispatch(mediaActions.setChannelID(""));
  }, [dispatch]);

  return { joinCall, leaveCall };
}
