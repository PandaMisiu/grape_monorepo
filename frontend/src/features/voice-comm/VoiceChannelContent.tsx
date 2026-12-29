import ParticipantTile from "@features/voice-comm/ParticipantTile";
import VoiceControlPanel from "@features/voice-comm/VoiceControlPanel";
import { useCallControls } from "@hooks/useCallControls";
import { mediaActions, RootState } from "@store/store";
import { getCamTrack } from "@utils/trackStore";
import {
  ICameraVideoTrack,
  LocalUser,
  RemoteUser,
  useRemoteAudioTracks,
  useRemoteVideoTracks,
} from "agora-rtc-react";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLoaderData, useParams } from "react-router-dom";
import { useVoice } from "./VoiceProvider";

export default function VoiceChannelContent() {
  const { serverID, channelID } = useParams();
  const [camTrack, setCamTrack] = useState<ICameraVideoTrack>(getCamTrack());

  const {
    activeConnection,
    micOn,
    cameraOn,
    audioOn,
    camTrackUpdate,
    channelID: callChannelID,
  } = useSelector((state: RootState) => state.media);
  const { users } = useSelector((state: RootState) => state.userRegistry);
  const displayName = useSelector(
    (state: RootState) => state.user.displayUsername
  );
  const { userID } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch();
  const { joinCall, leaveCall } = useCallControls();

  const { token } = useLoaderData();
  const { isLoading, setChannel, remoteUsers } = useVoice();
  const { audioTracks } = useRemoteAudioTracks(remoteUsers);
  const { videoTracks } = useRemoteVideoTracks(remoteUsers);

  useEffect(() => {
    if (!token) return;
    dispatch(mediaActions.setToken(token));
  }, [dispatch, token]);

  // SWITCH CHANNEL
  useEffect(() => {
    if (!activeConnection) return;
    if (!channelID || callChannelID === channelID) return;

    async function switchChannel() {
      await leaveCall();
      setTimeout(() => joinCall(channelID!), 500);
      dispatch(mediaActions.setServerID(serverID || ""));
      dispatch(mediaActions.setChannelID(channelID || ""));
    }
    switchChannel();
    setChannel(channelID);
  }, [
    activeConnection,
    callChannelID,
    channelID,
    dispatch,
    joinCall,
    leaveCall,
    serverID,
    setChannel,
  ]);

  // UDDATE CAMERA TRACK
  useEffect(() => {
    if (camTrackUpdate) {
      setCamTrack(getCamTrack());
      dispatch(mediaActions.setCamTrackUpdate(false));
    }
  }, [camTrackUpdate, camTrack, dispatch]);

  // PLAY VIDEO
  useEffect(() => {
    videoTracks.forEach((track) => {
      if (track) track.play(`remote-video-${track.getUserId()}`);
    });
  }, [videoTracks]);

  // PLAY AUDIO
  useEffect(() => {
    audioTracks.forEach((track) => {
      if (track) {
        if (!audioOn) {
          track.stop();
        } else {
          track.play();
        }
      }
    });
  }, [audioTracks, audioOn]);

  const participants: React.ReactNode[] = [
    activeConnection && (
      <ParticipantTile
        key="local"
        displayName={displayName}
        cameraOn={cameraOn}
        userID={userID}
      >
        <LocalUser
          className="rounded-sm"
          videoTrack={camTrack}
          cameraOn={cameraOn}
          micOn={micOn}
          playAudio={false}
          playVideo={cameraOn}
        />
      </ParticipantTile>
    ),
    ...remoteUsers.map((u) => (
      <ParticipantTile
        key={u.uid}
        displayName={users[u.uid]?.displayUsername || "Unknown"}
        cameraOn={u.hasVideo && u.videoTrack ? true : false}
        userID={String(u.uid)}
      >
        <RemoteUser
          user={u}
          className="rounded-sm"
          playAudio={true}
          playVideo={true}
        />
      </ParticipantTile>
    )),
  ];

  const cols = Math.floor((participants.length - 1) / 3) + 1;

  return (
    <ul
      key={channelID}
      className="flex-1 p-2.5 h-full grid gap-2.5"
      style={{ gridTemplateColumns: `repeat(${cols}, minmax(100px,1fr))` }}
    >
      {remoteUsers.length === 0 && !activeConnection && (
        <span className="text-font-secondary text-center col-span-full font-semibold flex items-center justify-center">
          No participants in this channel...
        </span>
      )}
      {!isLoading ? <>{participants}</> : <span>Loading...</span>}
      {activeConnection && <VoiceControlPanel />}
    </ul>
  );
}
