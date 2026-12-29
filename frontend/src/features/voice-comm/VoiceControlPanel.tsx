import MediaBtn from "./MediaBtn";
import { useCallControls } from "@hooks/useCallControls";
import { useSelector } from "react-redux";
import { RootState } from "@store/store";
import useMediaControls from "@hooks/useMediaControls";

export default function VoiceControlPanel() {
  const { leaveCall } = useCallControls();
  const {
    turnAudioOff,
    turnAudioOn,
    turnCameraOff,
    turnCameraOn,
    turnMicOff,
    turnMicOn,
  } = useMediaControls();
  const { micOn, cameraOn, audioOn } = useSelector(
    (state: RootState) => state.media
  );

  return (
    <div className="fixed bottom-2.5 h-18 rounded-md bg-cst-gray-750 p-2 flex gap-x-2 z-100">
      {micOn ? (
        <MediaBtn iconName={"mic"} onClick={() => turnMicOff()} />
      ) : (
        <MediaBtn iconName={"mic_off"} onClick={() => turnMicOn()} />
      )}

      {audioOn ? (
        <MediaBtn iconName={"volume_up"} onClick={() => turnAudioOff()} />
      ) : (
        <MediaBtn iconName={"volume_off"} onClick={() => turnAudioOn()} />
      )}

      {/* <MediaBtn iconName={"monitor"} onClick={shareScreen}></MediaBtn> */}
      {cameraOn ? (
        <MediaBtn iconName={"videocam"} onClick={() => turnCameraOff()} />
      ) : (
        <MediaBtn iconName={"videocam_off"} onClick={() => turnCameraOn()} />
      )}

      <MediaBtn
        iconName={"call_end"}
        className="bg-error-400 hover:bg-error-200"
        onClick={leaveCall}
      />
    </div>
  );
}
