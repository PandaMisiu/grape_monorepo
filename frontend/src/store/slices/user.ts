import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface UserState {
  displayUsername: string;
  username: string;
  email: string;
  birthDate: string;
  phoneNumber: string;
}

const initialState: UserState = {
  displayUsername: "",
  username: "",
  email: "",
  birthDate: "",
  phoneNumber: "",
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setUserData(state, action: PayloadAction<UserState>) {
      state.displayUsername = action.payload.displayUsername;
      state.username = action.payload.username;
      state.email = action.payload.email;
      state.birthDate = action.payload.birthDate;
      state.phoneNumber = action.payload.phoneNumber;
    },
    setDisplayName(state, action: PayloadAction<string>) {
      state.displayUsername = action.payload;
    },
    setUsername(state, action: PayloadAction<string>) {
      state.username = action.payload;
    },
    setEmail(state, action: PayloadAction<string>) {
      state.email = action.payload;
    },
    setBirthDate(state, action: PayloadAction<string>) {
      state.birthDate = action.payload;
    },
    setPhoneNumber(state, action: PayloadAction<string>) {
      state.phoneNumber = action.payload;
    },
  },
});

export default userSlice;
