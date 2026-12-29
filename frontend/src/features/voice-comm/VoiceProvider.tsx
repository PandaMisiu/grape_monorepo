import { createContext, useContext, useEffect, useState } from "react";
import { useJoin, useRemoteUsers } from "agora-rtc-react";
import { useSelector } from "react-redux";
import { RootState } from "@store/store";

interface VoiceContextType {
  remoteUsers: ReturnType<typeof useRemoteUsers>;
  setChannel: React.Dispatch<React.SetStateAction<string>>;
  isLoading: boolean;
}

const VoiceContext = createContext<VoiceContextType>(null!);

export function VoiceProvider({ children }: { children: React.ReactNode }) {
  const [channel, setChannel] = useState("");
  const [appID] = useState("aa409bcd58a94d8199a0cc74c48de19a");

  const { userID } = useSelector((state: RootState) => state?.auth);
  const { token, activeConnection } = useSelector(
    (state: RootState) => state.media
  );

  const { isConnected, isLoading } = useJoin(
    { appid: appID, channel, uid: userID, token },
    !!(channel && userID && token && activeConnection)
  );

  console.log("IS CONNECTED: ", isConnected);

  const agoraRemoteUsers = useRemoteUsers();
  const [remoteUsers, setRemoteUsers] = useState<typeof agoraRemoteUsers>([]);

  useEffect(() => {
    setRemoteUsers(agoraRemoteUsers);
  }, [agoraRemoteUsers]);

  const value = { remoteUsers, setChannel, isLoading, isConnected };

  return (
    <VoiceContext.Provider value={value}>{children}</VoiceContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useVoice = () => useContext(VoiceContext);
