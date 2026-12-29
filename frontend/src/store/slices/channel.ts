import { ChatMessageType } from "@custom-types/types";
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface ChannelState {
  messageList: Array<ChatMessageType>;
}

const initialState: ChannelState = {
  messageList: [],
};

const channelSlice = createSlice({
  name: "channel",
  initialState,
  reducers: {
    setMessageList(state, action: PayloadAction<Array<ChatMessageType>>) {
      state.messageList = action.payload;
    },
    addMessage(state, action: PayloadAction<ChatMessageType>) {
      state.messageList.push(action.payload);
    },
    removeMessage(state, action: PayloadAction<{ messageID: string }>) {
      const { messageID } = action.payload;
      state.messageList = state.messageList.filter(
        (m) => m.messageID !== messageID
      );
    },

    editMessage(state, action: PayloadAction<{ message: ChatMessageType }>) {
      const { message } = action.payload;

      state.messageList = state.messageList.map((m) =>
        m.messageID === message.messageID ? message : m
      );
    },
  },
});

export default channelSlice;
