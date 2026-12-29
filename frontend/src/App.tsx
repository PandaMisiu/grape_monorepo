import { createBrowserRouter, RouterProvider } from "react-router-dom";
import AgoraRTC, { AgoraRTCProvider } from "agora-rtc-react";
import VoiceChannelPage from "@pages/VoiceChannelPage";
import HomePage from "@pages/HomePage";
import LandingPage from "@pages/LandingPage";
import LoginPage from "@pages/LoginPage";
import ProtectedRoute from "@pages/ProtectedRoute";
import RegisterPage from "@pages/RegisterPage";
import RootChannels from "@pages/RootChannels";
import ServerPage from "@pages/ServerPage";
import TextChannelPage from "@pages/TextChannelPage";
import { voiceLoader } from "@loaders/voiceLoader";
import PrivateChatPage from "@pages/PrivateChatPage";
import { ConfirmDialog } from "@features/confirm-dialog/ConfirmDialog";
import NotificationContainer from "@features/notifications/NotificationContainer";
import VoiceCallManager from "@features/voice-comm/VoiceCallManager";
import { VoiceProvider } from "@features/voice-comm/VoiceProvider";
import { useMemo } from "react";

AgoraRTC.setLogLevel(4);

const router = createBrowserRouter([
  {
    path: "/channels",
    element: <ProtectedRoute />,
    children: [
      {
        path: "",
        element: <RootChannels />,
        children: [
          {
            path: "me",
            element: <HomePage />,
            children: [
              {
                path: ":chatID",
                element: <PrivateChatPage />,
              },
            ],
          },
          {
            path: ":serverID",
            element: <ServerPage />,
            children: [
              {
                path: "t/:channelID",
                element: <TextChannelPage />,
              },
              {
                path: "v/:channelID",
                element: <VoiceChannelPage />,
                loader: voiceLoader,
              },
            ],
          },
        ],
      },
    ],
  },

  {
    path: "/",
    element: <LandingPage />,
  },
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/register",
    element: <RegisterPage />,
  },
]);

function App() {
  const client = useMemo(
    () => AgoraRTC.createClient({ mode: "rtc", codec: "vp8" }),
    []
  );
  return (
    <>
      <AgoraRTCProvider client={client}>
        <VoiceProvider>
          <VoiceCallManager />
          <RouterProvider router={router} />
          <ConfirmDialog />
          <NotificationContainer />
        </VoiceProvider>
      </AgoraRTCProvider>
    </>
  );
}

export default App;
