import { IMicrophoneAudioTrack, IRemoteAudioTrack } from "agora-rtc-react";

export function muteRemoteAudio(audioTrack: IRemoteAudioTrack | null) {
  if (!audioTrack) return;
  audioTrack.setVolume(0);
}

export function unmuteRemoteAudio(audioTrack: IRemoteAudioTrack | null) {
  if (!audioTrack) return;
  audioTrack.setVolume(100);
}

export function muteLocalAudio(audioTrack: IMicrophoneAudioTrack | null) {
  if (!audioTrack) return;
  audioTrack.setVolume(0);
}

export function unmuteLocalAudio(audioTrack: IMicrophoneAudioTrack | null) {
  if (!audioTrack) return;
  audioTrack.setVolume(100);
}
