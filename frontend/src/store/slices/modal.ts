import { ModalType } from "@custom-types/types";
import { createSlice } from "@reduxjs/toolkit";

interface ModalState {
  modalType: ModalType;
  id: string;
  extraPayload: Record<string, unknown>;
}

const initialState: ModalState = {
  modalType: "none",
  id: "",
  extraPayload: {},
};

const modalSlice = createSlice({
  name: "modal",
  initialState,
  reducers: {
    openModal(state, action) {
      state.modalType = action.payload.modalType;
      state.id = action.payload.id;
      state.extraPayload = action.payload.extraPayload ?? {};
    },
    closeModal(state) {
      state.modalType = "none";
      state.id = "";
      state.extraPayload = {};
    },
  },
});

export default modalSlice;
