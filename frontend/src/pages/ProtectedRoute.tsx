import { useDispatch, useSelector } from "react-redux";
import { Navigate, Outlet, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { validateToken } from "@services/validationService";
import {
  RootState,
  authActions,
  userActions,
  serverActions,
} from "@store/store";
import { fetchExtendedUserData } from "@utils/fetchUserData";
import LoadingPage from "./LoadingPage";
import WebSocketManager from "@features/ws/WebSocketManager";
import {
  getAccessToken,
  getRefreshToken,
  refreshToken,
  saveTokensToLocalStorage,
  startTokenMonitor,
} from "@services/tokenService";
import { fetchUserServers } from "@services/userService";

export default function ProtectedRoute() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [areServersFetched, setAreServersFetched] = useState(false);

  const { userID, isAuthenticated } = useSelector(
    (state: RootState) => state.auth
  );

  // AUTH
  useEffect(() => {
    async function fetchData() {
      try {
        if (!isAuthenticated) {
          const authResponse = await validateToken();

          if (!authResponse) {
            console.log("Invalid token, trying to refresh token...");
            const tokenData = await refreshToken(
              getAccessToken() || "",
              getRefreshToken() || ""
            );
            if (!tokenData) {
              throw new Error("Token refresh failed, redirecting to login...");
            }
            console.log("Token refreshed successfully");
            const { accessToken, refreshToken: refreshTokenValue } = tokenData;

            saveTokensToLocalStorage(accessToken, refreshTokenValue);
          }
          const { valid, userID } = authResponse;

          if (valid && userID) {
            dispatch(authActions.authenticate());
            dispatch(authActions.setUserID(userID));
          }

          startTokenMonitor();
        }
      } catch (error) {
        console.log(error);
        navigate("/login", { replace: true });
      }
    }

    fetchData();
  }, [dispatch, isAuthenticated, navigate]);

  // DATA FETCHING
  useEffect(() => {
    if (!userID) return;
    async function fetchData() {
      const fetchedServers = await fetchUserServers();
      const fetchedUserData = await fetchExtendedUserData(userID);
      dispatch(serverActions.setServerList(fetchedServers));
      dispatch(userActions.setUserData(fetchedUserData));
      setAreServersFetched(true);
    }

    fetchData();
  }, [dispatch, userID]);

  if (!isAuthenticated) {
    return <LoadingPage />;
  }

  return isAuthenticated ? (
    <WebSocketManager>
      <Outlet context={{ areServersFetched }} />
    </WebSocketManager>
  ) : (
    <Navigate to="/login" replace />
  );
}
