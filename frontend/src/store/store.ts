import { configureStore } from "@reduxjs/toolkit";
import authSlice from "./slices/auth";
import modalSlice from "./slices/modal";
import serverSlice from "./slices/server";
import userSlice from "./slices/user";
import friendsSlice from "./slices/friends";
import mediaSlice from "./slices/media";
import channelSlice from "./slices/channel";
import userRegistrySlice from "./slices/userRegistry";
import privateChatSlice from "./slices/privateChat";
import { confirmDialogSlice } from "./slices/confirm";
import notificationsSlice from "./slices/notification";
import voiceSlice from "./slices/voice";
import uiSlice from "./slices/ui";

const store = configureStore({
  reducer: {
    auth: authSlice.reducer,
    media: mediaSlice.reducer,
    voice: voiceSlice.reducer,
    modal: modalSlice.reducer,
    server: serverSlice.reducer,
    user: userSlice.reducer,
    userRegistry: userRegistrySlice.reducer,
    friends: friendsSlice.reducer,
    channel: channelSlice.reducer,
    privateChat: privateChatSlice.reducer,
    confirm: confirmDialogSlice.reducer,
    notifications: notificationsSlice.reducer,
    ui: uiSlice.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ["confirm/openConfirm"],
        ignoredPaths: ["confirm.resolver"],
      },
    }),
});

export const { openConfirm, closeConfirm } = confirmDialogSlice.actions;
export const authActions = authSlice.actions;
export const modalActions = modalSlice.actions;
export const serverActions = serverSlice.actions;
export const userActions = userSlice.actions;
export const userRegistryActions = userRegistrySlice.actions;
export const friendsActions = friendsSlice.actions;
export const mediaActions = mediaSlice.actions;
export const channelActions = channelSlice.actions;
export const voiceActions = voiceSlice.actions;
export const privateChatActions = privateChatSlice.actions;
export const { addNotification, clearNotification } =
  notificationsSlice.actions;
export type RootState = ReturnType<typeof store.getState>;
export default store;
export type AppDispatch = typeof store.dispatch;
export const { setSidePanelOpen, toggleSidePanel } = uiSlice.actions;
