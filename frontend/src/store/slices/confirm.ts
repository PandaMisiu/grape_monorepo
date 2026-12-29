import { createSlice, PayloadAction } from "@reduxjs/toolkit";

type ConfirmDialogState = {
  isOpen: boolean;
  message: string;
  title?: string;
  resolver?: (confirmed: boolean) => void;
};

const initialState: ConfirmDialogState = {
  isOpen: false,
  message: "",
};

export const confirmDialogSlice = createSlice({
  name: "confirm",
  initialState,
  reducers: {
    openConfirm: (
      state,
      action: PayloadAction<{
        message: string;
        title?: string;
        resolver: (confirmed: boolean) => void;
      }>
    ) => {
      state.isOpen = true;
      state.message = action.payload.message;
      state.title = action.payload.title;
      state.resolver = action.payload.resolver;
    },
    closeConfirm: (state, action: PayloadAction<boolean>) => {
      state.isOpen = false;
      state.message = "";
      state.title = "";
      state.resolver?.(action.payload);
      state.resolver = undefined;
    },
  },
});

export default confirmDialogSlice.reducer;
