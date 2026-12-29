import axios from "axios";
import { jwtDecode } from "jwt-decode";

interface DecodedToken {
  exp: number;
}

interface RefreshTokenPayload {
  accessToken: string;
  refreshToken: string;
}

export function saveTokensToLocalStorage(
  accessToken: string,
  refreshToken: string
) {
  localStorage.setItem("accessToken", accessToken);
  localStorage.setItem("refreshToken", refreshToken);
}

export function clearTokensFromLocalStorage() {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
}

export function getAccessToken(): string | null {
  return localStorage.getItem("accessToken");
}

export function getRefreshToken(): string | null {
  return localStorage.getItem("accessToken");
}

export function attachAccessToken() {
  const token = getAccessToken();
  if (!token) {
    throw new Error("No access token found");
  }
  return `Bearer ${token}`;
}

export async function refreshTokenIfNeeded(
  payload: RefreshTokenPayload
): Promise<string | null> {
  const { accessToken, refreshToken: refreshTokenValue } = payload;

  try {
    const decoded: DecodedToken = jwtDecode(accessToken);
    const currentTime = Math.floor(Date.now() / 1000);
    const timeLeft = decoded.exp - currentTime;

    if (timeLeft < 120) {
      const data = await refreshToken(accessToken, refreshTokenValue);

      if (!data) throw new Error("Failed to refresh token");

      const newAccessToken = data.accessToken;

      localStorage.setItem("accessToken", newAccessToken);
      console.log("Access token refreshed successfully");
      return newAccessToken;
    }

    return accessToken;
  } catch (error) {
    console.error("Error checking or refreshing token:", error);
    return null;
  }
}

export function startTokenMonitor() {
  const checkAndRefresh = async () => {
    const accessToken = localStorage.getItem("accessToken");
    const refreshToken = localStorage.getItem("refreshToken");

    if (!accessToken || !refreshToken) {
      console.warn("No tokens found. Skipping refresh.");
      scheduleNext();
      return;
    }

    await refreshTokenIfNeeded({ accessToken, refreshToken });
    scheduleNext();
  };

  const scheduleNext = () => {
    setTimeout(checkAndRefresh, 30_000);
  };

  checkAndRefresh();
}

export async function validateToken() {
  try {
    const response = await axios.get(
      "http://localhost:8081/api/auth/validate",
      {
        params: {
          token: getAccessToken(),
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error("Error during authentication:", error);
    return null;
  }
}

export async function refreshToken(accessToken: string, refreshToken: string) {
  try {
    const response = await axios.post(
      "http://localhost:8081/api/auth/refresh",
      {
        accessToken,
        refreshToken,
      }
    );

    return response.data;
  } catch (error) {
    console.error("Error refreshing token:", error);
    return null;
  }
}
