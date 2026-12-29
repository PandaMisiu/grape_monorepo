import { modalActions, RootState } from "@store/store";
import { useDispatch, useSelector } from "react-redux";
import UserAvatar from "./UserAvatar";
import IconBtn from "@components/buttons/IconBtn";
import useMediaControls from "@hooks/useMediaControls";
import { useCallControls } from "@hooks/useCallControls";

export default function UserBanner() {
  const { userID } = useSelector((state: RootState) => state.auth);

  const { username, displayUsername } = useSelector(
    (state: RootState) => state.user
  );

  const { micOn, cameraOn, audioOn, activeConnection } = useSelector(
    (state: RootState) => state.media
  );
  const {
    turnAudioOff,
    turnAudioOn,
    turnCameraOff,
    turnCameraOn,
    turnMicOff,
    turnMicOn,
  } = useMediaControls();
  const { leaveCall } = useCallControls();
  const dispatch = useDispatch();

  function handleOpenUserSettings() {
    dispatch(modalActions.openModal({ modalType: "userSettings" }));
  }

  return (
    <>
      {activeConnection && (
        <div className="h-10 bg-cst-gray-750 w-full flex mb-0.5 justify-between">
          {cameraOn ? (
            <IconBtn
              icon="videocam"
              iconSize="xl"
              iconStyling="text-font-muted hover:text-font-secondary"
              onClick={turnCameraOff}
            />
          ) : (
            <IconBtn
              icon="videocam_off"
              iconSize="xl"
              iconStyling="text-font-muted hover:text-font-secondary !text-error-300"
              onClick={turnCameraOn}
            />
          )}
          <IconBtn
            icon="call_end"
            iconSize="xl"
            iconStyling="text-font-muted hover:text-error-300"
            onClick={leaveCall}
          />
        </div>
      )}

      <div className="w-full min-h-[80px] rounded-sm bg-cst-gray-750 flex justify-between items-center px-4">
        <div className="flex gap-x-2 h-full font-medium items-center truncate mr-1">
          <UserAvatar size="small" userID={userID} />
          <div className="flex flex-col h-full justify-center truncate">
            <span className="font-nunito text-font-secondary max-sm:text-sm truncate">
              {displayUsername}
            </span>
            <span className="font-nunito text-font-muted text-xs truncate">
              {username}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-x-2">
          {micOn ? (
            <IconBtn
              icon="mic"
              iconSize="xl"
              iconStyling="text-font-muted hover:text-font-secondary"
              onClick={turnMicOff}
            />
          ) : (
            <IconBtn
              icon="mic_off"
              iconSize="xl"
              iconStyling="text-font-muted hover:text-font-secondary !text-error-300"
              onClick={turnMicOn}
            />
          )}

          {audioOn ? (
            <IconBtn
              icon="volume_up"
              iconSize="xl"
              iconStyling="text-font-muted hover:text-font-secondary"
              onClick={turnAudioOff}
            />
          ) : (
            <IconBtn
              icon="volume_off"
              iconSize="xl"
              iconStyling="text-font-muted hover:text-font-secondary !text-error-300"
              onClick={turnAudioOn}
            />
          )}

          <IconBtn
            icon="settings"
            iconSize="xl"
            iconStyling="text-font-muted hover:text-font-secondary"
            onClick={handleOpenUserSettings}
          />
        </div>
      </div>
    </>
  );
}
