import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface AuthState {
  userID: string;
  isAuthenticated: boolean;
}

const initialState: AuthState = {
  userID: "",
  isAuthenticated: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUserID(state, action: PayloadAction<string>) {
      state.userID = action.payload;
    },
    authenticate(state) {
      state.isAuthenticated = true;
    },
    logout(state) {
      state.isAuthenticated = false;
      state.userID = "";
    },
  },
});

export default authSlice;
