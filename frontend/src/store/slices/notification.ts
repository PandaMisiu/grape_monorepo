import { createSlice, PayloadAction } from "@reduxjs/toolkit";

type Notification = {
  message: string;
  type?: "error" | "success" | "info" | "message";
  userID?: string;
  destinationID?: string;
};

type NotificationsState = {
  current?: Notification;
};

const initialState: NotificationsState = {
  current: undefined,
};

const notificationsSlice = createSlice({
  name: "notifications",
  initialState,
  reducers: {
    addNotification: (state, action: PayloadAction<Notification>) => {
      state.current = action.payload;
    },
    clearNotification: (state) => {
      state.current = undefined;
    },
  },
});

export default notificationsSlice;
