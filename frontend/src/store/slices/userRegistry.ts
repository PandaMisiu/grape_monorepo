import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { attachAccessToken } from "@services/tokenService";
import axios from "axios";

interface UserData {
  username: string;
  displayUsername: string;
}

interface UsersState {
  users: Record<string, UserData>;
}

const initialState: UsersState = {
  users: {},
};

export const fetchUsersByIds = createAsyncThunk<
  Record<string, UserData>,
  string[]
>("users/fetchUsersByIds", async (userIDs) => {
  try {
    if (!userIDs || userIDs.length === 0)
      return new Promise((resolve) => resolve({}));
    const response = await axios.get("http://localhost:8082/api/users/simple", {
      headers: {
        Authorization: attachAccessToken(),
      },
      params: {
        ids: userIDs,
      },
    });

    const usersMap: Record<string, UserData> = {};
    for (const user of response.data) {
      usersMap[user.userID] = {
        username: user.username,
        displayUsername: user.displayUsername,
      };
    }
    return usersMap;
  } catch (error) {
    console.error("Error fetching users by IDs:", error);
    throw error;
  }
});

const userRegistrySlice = createSlice({
  name: "userRegistry",
  initialState,
  reducers: {
    addDefaultUser(
      state,
      action: PayloadAction<{ userID: string; userData: UserData }>
    ) {
      const { userID, userData } = action.payload;
      state.users[userID] = userData;
    },
    updateUser(
      state,
      action: PayloadAction<{ userID: string; userData: UserData }>
    ) {
      const { userID, userData } = action.payload;
      if (state.users[userID]) {
        state.users[userID] = userData;
      } else {
        console.warn(`User with ID ${userID} does not exist in the registry.`);
      }
    },
  },
  extraReducers: (builder) => {
    builder.addCase(
      fetchUsersByIds.fulfilled,
      (state, action: PayloadAction<Record<string, UserData>>) => {
        state.users = {
          ...state.users,
          ...action.payload,
        };
      }
    );
  },
});

export default userRegistrySlice;
