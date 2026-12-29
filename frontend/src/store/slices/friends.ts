import {
  ChatMessageType,
  FriendInviteDTO,
  FriendshipElement,
} from "@custom-types/types";
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface FriendsState {
  friendInvitesList: Array<FriendInviteDTO>;
  friendsList: Array<FriendshipElement>;
  messageList: Array<ChatMessageType>;
  isDataFetched: boolean;
}

const initialState: FriendsState = {
  friendInvitesList: [],
  friendsList: [],
  messageList: [],
  isDataFetched: false,
};

const friendsSlice = createSlice({
  name: "friends",
  initialState,
  reducers: {
    setFriendInvitesList(state, action: PayloadAction<Array<FriendInviteDTO>>) {
      state.friendInvitesList = action.payload;
    },
    addFriendInvitesListElement(state, action: PayloadAction<FriendInviteDTO>) {
      state.friendInvitesList.push(action.payload);
    },
    removeFriendInvitesListElement(state, action: PayloadAction<string>) {
      state.friendInvitesList = state.friendInvitesList.filter(
        (invite) => invite.inviteID !== action.payload
      );
    },
    setMessageList(state, action: PayloadAction<Array<ChatMessageType>>) {
      state.messageList = action.payload;
    },
    addMessageListElement(state, action: PayloadAction<ChatMessageType>) {
      state.messageList.push(action.payload);
    },

    setFriendsList(state, action: PayloadAction<Array<FriendshipElement>>) {
      state.friendsList = action.payload;
    },
    addFriendsListElement(state, action: PayloadAction<FriendshipElement>) {
      state.friendsList.push(action.payload);
    },
    removeFriendsListElement(state, action: PayloadAction<string>) {
      state.friendsList = state.friendsList.filter(
        (friend) => friend.friendshipID !== action.payload
      );
    },
    setIsDataFetched(state, action: PayloadAction<boolean>) {
      state.isDataFetched = action.payload;
    },
  },
});

export default friendsSlice;
