import { Dispatch } from "@reduxjs/toolkit";
import {
  validateAnyName,
  validateBirthDate,
  validateEmail,
  validatePassword,
} from "./validationService";
import { addNotification, authActions } from "@store/store";
import axios from "axios";
import { saveTokensToLocalStorage, startTokenMonitor } from "./tokenService";

interface LoginParams {
  username: string;
  password: string;
}

interface LoginUtils {
  dispatch: Dispatch;
  navigate: (path: string, options?: { replace?: boolean }) => void;
}

export async function login(LoginParams: LoginParams, LoginUtils: LoginUtils) {
  const { username, password } = LoginParams;
  const { dispatch, navigate } = LoginUtils;

  if (!validateAnyName(username) || !validatePassword(password)) {
    dispatch(
      addNotification({
        type: "error",
        message: "Invalid username or password.",
      })
    );
    return;
  }

  try {
    const response = await axios.post("http://localhost:8081/api/auth/login", {
      username,
      password,
    });

    const { userID, accessToken, refreshToken } = response.data;

    dispatch(authActions.authenticate());
    dispatch(authActions.setUserID(userID));
    saveTokensToLocalStorage(accessToken, refreshToken);
    startTokenMonitor();

    navigate("/channels/me", { replace: true });
  } catch (error) {
    dispatch(
      addNotification({
        type: "error",
        message: "Login failed. Please try again.",
      })
    );
    console.error(error);
  }
}

function validateRegisterInput(
  username: string,
  displayUsername: string,
  email: string,
  password: string,
  confirmPassword: string,
  birthDate: string,
  dispatch: Dispatch
): boolean {
  if (!validateAnyName(username)) {
    dispatch(
      addNotification({
        type: "error",
        message:
          "Username must be 4-30 characters, start with an uppercase letter, and contain at least 1 special symbol.",
      })
    );
    return false;
  }

  if (displayUsername && !validateAnyName(displayUsername)) {
    dispatch(
      addNotification({
        type: "error",
        message:
          "Display username must be 4-30 characters, start with an uppercase letter, and contain at least 1 special symbol.",
      })
    );
    return false;
  }

  if (!validateEmail(email)) {
    dispatch(
      addNotification({
        type: "error",
        message: "Invalid email format.",
      })
    );
    return false;
  }
  if (!validatePassword(password)) {
    dispatch(
      addNotification({
        type: "error",
        message:
          "Password must be at least 8 characters long, contain one uppercase letter, one lowercase letter, one number, and one special character.",
      })
    );
    return false;
  }

  if (password !== confirmPassword) {
    dispatch(
      addNotification({
        type: "error",
        message: "Passwords do not match.",
      })
    );
    return false;
  }

  if (!validateBirthDate(birthDate)) {
    dispatch(
      addNotification({
        type: "error",
        message: "You must be at least 13 years old to register.",
      })
    );
    return false;
  }
  return true;
}

export async function register(
  event: React.FormEvent<HTMLButtonElement>,
  username: string,
  displayUsername: string,
  email: string,
  password: string,
  confirmPassword: string,
  birthDate: string,
  dispatch: Dispatch,
  navigate: (path: string, options?: { replace?: boolean }) => void
) {
  event.preventDefault();

  if (
    !validateRegisterInput(
      username,
      displayUsername,
      email,
      password,
      confirmPassword,
      birthDate,
      dispatch
    )
  )
    return;

  try {
    const regData = {
      username: username,
      displayUsername: displayUsername,
      email: email,
      password: password,
      birthDate: birthDate,
    };

    const response = await axios.post(
      "http://localhost:8081/api/auth/register",
      regData
    );

    if (!response) throw new Error("Account creation failed");

    navigate("/login", { replace: true });
    dispatch(
      addNotification({
        type: "success",
        message: "Account created successfully. Please log in.",
      })
    );
  } catch (error) {
    dispatch(
      addNotification({
        type: "error",
        message: "Login failed. Please try again.",
      })
    );
    console.error(error);
  }
}
