import { createSlice, PayloadAction } from "@reduxjs/toolkit";

type UIState = {
  sidePanelOpen: boolean;
};

const initialState: UIState = {
  sidePanelOpen: true,
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    setSidePanelOpen(state, action: PayloadAction<boolean>) {
      state.sidePanelOpen = action.payload;
    },
    toggleSidePanel(state) {
      state.sidePanelOpen = !state.sidePanelOpen;
    },
  },
});

export default uiSlice;
