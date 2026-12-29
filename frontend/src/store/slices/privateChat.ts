import { ChatMessageType, PrivateChat } from "@custom-types/types";
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface PrivateChatState {
  messages: Record<string, Array<ChatMessageType>>;
  chats: Array<PrivateChat>;
}

const initialState: PrivateChatState = {
  messages: {},
  chats: [],
};

const privateChatSlice = createSlice({
  name: "privateChat",
  initialState,
  reducers: {
    setPrivateChatMessages(
      state,
      action: PayloadAction<{ chatID: string; messages: ChatMessageType[] }>
    ) {
      const { chatID, messages } = action.payload;
      state.messages[chatID] = messages;
    },
    setPrivateChats(state, action: PayloadAction<PrivateChat[]>) {
      state.chats = action.payload;
    },
    addPrivateChat(state, action: PayloadAction<PrivateChat>) {
      const { chatID } = action.payload;
      const foundChat = state.chats.find((c) => c.chatID === chatID);
      if (!foundChat) state.chats.push(action.payload);
    },
    updatePrivateChat(state, action: PayloadAction<PrivateChat>) {
      state.chats = state.chats.map((chat) => {
        return chat.chatID === action.payload.chatID ? action.payload : chat;
      });
    },
    addMessage(state, action: PayloadAction<ChatMessageType>) {
      state.messages[action.payload.destinationID].push(action.payload);
    },

    removeMessage(
      state,
      action: PayloadAction<{ chatID: string; messageID: string }>
    ) {
      const { chatID, messageID } = action.payload;
      state.messages[chatID] = state.messages[chatID].filter(
        (m) => m.messageID !== messageID
      );
    },

    editMessage(
      state,
      action: PayloadAction<{ chatID: string; message: ChatMessageType }>
    ) {
      const { chatID, message } = action.payload;
      state.messages[chatID] = state.messages[chatID].map((m) =>
        m.messageID === message.messageID ? message : m
      );
    },
  },
});

export default privateChatSlice;
