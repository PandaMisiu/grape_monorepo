import { ICameraVideoTrack, IMicrophoneAudioTrack } from "agora-rtc-react";

let micTrack: IMicrophoneAudioTrack;
let camTrack: ICameraVideoTrack;

export const setMicTrack = (track: IMicrophoneAudioTrack) => {
  micTrack = track;
};
export const setCamTrack = (track: ICameraVideoTrack) => {
  camTrack = track;
};

export const getMicTrack = () => micTrack;
export const getCamTrack = () => camTrack;
