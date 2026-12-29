import store, { authActions, userActions } from "@store/store";
import axios from "axios";
import { attachAccessToken, clearTokensFromLocalStorage } from "./tokenService";
import {
  validateAnyName,
  validateEmail,
  validatePassword,
} from "./validationService";
import { Dispatch } from "@reduxjs/toolkit";
import { ServerOrder } from "@custom-types/types";

export async function logout() {
  clearTokensFromLocalStorage();
  store.dispatch(authActions.logout());
}

export async function editUserData(
  userID: string,
  displayUsername: string,
  username: string,
  email: string,
  dispatch: Dispatch
) {
  try {
    if (!validateAnyName(displayUsername)) {
      console.log("Display username is wrong format");
      return;
    }

    if (!validateAnyName(username)) {
      console.log("Username is wrong format");
      return;
    }

    if (!validateEmail(email)) {
      console.log("Email is wrong format");
      return;
    }

    const response = await axios.put(
      "http://localhost:8082/api/users",
      {
        userID: userID,
        username: username,
        displayUsername: displayUsername,
        email: email,
      },
      {
        headers: {
          Authorization: attachAccessToken(),
        },
      }
    );

    if (response.status === 200) {
      dispatch(userActions.setDisplayName(displayUsername));
      dispatch(userActions.setUsername(username));
      dispatch(userActions.setEmail(email));
    }
  } catch (error) {
    console.error("Error updating user data:", error);
  }
}

export async function changePassword(
  userID: string,
  newPassword: string,
  confirmPassword: string
) {
  if (newPassword !== confirmPassword) {
    console.log("Password not same");
    return;
  }

  if (!validatePassword(newPassword)) {
    console.log("Password is wrong format");
    return;
  }

  await axios.put(
    "http://localhost:8081/api/auth/password",
    { userID: userID, newPassword: newPassword },
    {
      headers: {
        Authorization: attachAccessToken(),
      },
    }
  );
}

export async function fetchUserServers() {
  const response = await axios.get("http://localhost:8083/api/server/servers", {
    headers: {
      Authorization: attachAccessToken(),
    },
  });

  return response.data;
}

export async function reorderUserServers(serverOrder: ServerOrder[]) {
  console.log("ORDER", serverOrder);
  try {
    console.log("ORDER", serverOrder);
    const response = await axios.put(
      "http://localhost:8083/api/server/servers/order",
      serverOrder,
      {
        headers: {
          Authorization: attachAccessToken(),
        },
      }
    );

    console.log(response.data);
  } catch (error) {
    console.error(error);
  }
}
