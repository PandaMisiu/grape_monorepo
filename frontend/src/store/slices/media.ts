import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface MediaState {
  activeConnection: boolean;
  micOn: boolean;
  cameraOn: boolean;
  audioOn: boolean;
  camTrackUpdate: boolean;
  token: string;
  serverID: string;
  channelID: string;
}

const initialState: MediaState = {
  activeConnection: false,
  micOn: true,
  cameraOn: false,
  audioOn: true,
  camTrackUpdate: false,
  token: "",
  serverID: "",
  channelID: "",
};

const mediaSlice = createSlice({
  name: "media",
  initialState,
  reducers: {
    setActiveConnection(state, action: PayloadAction<boolean>) {
      state.activeConnection = action.payload;
    },
    setCamera(state, action: PayloadAction<boolean>) {
      state.cameraOn = action.payload;
    },
    setToken(state, action: PayloadAction<string>) {
      state.token = action.payload;
    },
    setServerID(state, action: PayloadAction<string>) {
      state.serverID = action.payload;
    },
    setChannelID(state, action: PayloadAction<string>) {
      state.channelID = action.payload;
    },
    setCamTrackUpdate(state, action: PayloadAction<boolean>) {
      state.camTrackUpdate = action.payload;
    },
    muteMic(state) {
      state.micOn = false;
    },
    unmuteMic(state) {
      state.micOn = true;
    },
    muteAudio(state) {
      state.audioOn = false;
    },
    unmuteAudio(state) {
      state.audioOn = true;
    },
  },
});

export default mediaSlice;
