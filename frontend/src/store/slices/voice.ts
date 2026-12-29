import { createSlice, PayloadAction } from "@reduxjs/toolkit";

type VoiceChannelState = {
  channelID: string;
  userCount: number | null;
};

interface VoiceState {
  channels: VoiceChannelState[];
}

const initialState: VoiceState = {
  channels: [],
};

const voiceSlice = createSlice({
  name: "voice",
  initialState,
  reducers: {
    setChannels(
      state,
      action: PayloadAction<{
        channels: VoiceChannelState[];
      }>
    ) {
      const { channels } = action.payload;

      state.channels = channels;
    },
    setChannelUserCount(
      state,
      action: PayloadAction<{
        channelID: string;
        userCount: number | null;
      }>
    ) {
      const { channelID, userCount } = action.payload;
      if (!userCount) return;

      state.channels = state.channels.map((channel) => {
        if (channel.channelID === channelID) {
          return { ...channel, userCount };
        }
        return channel;
      });
    },
  },
});

export default voiceSlice;
