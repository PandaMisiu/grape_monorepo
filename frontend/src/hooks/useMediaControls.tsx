import { mediaActions } from "@store/store";
import { useCallback } from "react";
import { useDispatch } from "react-redux";

export default function useMediaControls() {
  const dispatch = useDispatch();

  const turnMicOff = useCallback(
    () => dispatch(mediaActions.muteMic()),
    [dispatch]
  );
  const turnMicOn = useCallback(
    () => dispatch(mediaActions.unmuteMic()),
    [dispatch]
  );

  const turnAudioOff = useCallback(
    () => dispatch(mediaActions.muteAudio()),
    [dispatch]
  );
  const turnAudioOn = useCallback(
    () => dispatch(mediaActions.unmuteAudio()),
    [dispatch]
  );

  const turnCameraOn = useCallback(
    () => dispatch(mediaActions.setCamera(true)),
    [dispatch]
  );

  const turnCameraOff = useCallback(
    () => dispatch(mediaActions.setCamera(false)),
    [dispatch]
  );

  return {
    turnMicOff,
    turnMicOn,
    turnAudioOff,
    turnAudioOn,
    turnCameraOn,
    turnCameraOff,
  };
}
