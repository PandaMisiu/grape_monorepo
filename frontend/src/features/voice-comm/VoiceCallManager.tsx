import { mediaActions, RootState } from "@store/store";
import {
  useLocalCameraTrack,
  useLocalMicrophoneTrack,
  usePublish,
} from "agora-rtc-react";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setCamTrack, setMicTrack } from "@utils/trackStore";

export default function VoiceCallManager() {
  const { micOn, cameraOn } = useSelector((state: RootState) => state.media);

  const { localMicrophoneTrack } = useLocalMicrophoneTrack(micOn);
  const { localCameraTrack } = useLocalCameraTrack(cameraOn);
  const dispatch = useDispatch();

  usePublish([localMicrophoneTrack, localCameraTrack]);

  useEffect(() => {
    if (localCameraTrack) {
      dispatch(mediaActions.setCamTrackUpdate(true));
      setCamTrack(localCameraTrack);
    }
  }, [dispatch, localCameraTrack]);

  useEffect(() => {
    if (localMicrophoneTrack) {
      setMicTrack(localMicrophoneTrack);
    }
  }, [localMicrophoneTrack]);

  useEffect(() => {
    if (localMicrophoneTrack) {
      localMicrophoneTrack.setEnabled(micOn);
    }
  }, [localMicrophoneTrack, micOn]);

  return null;
}
