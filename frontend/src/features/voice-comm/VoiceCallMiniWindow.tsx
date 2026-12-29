import PrimaryBtn from "@components/buttons/PrimaryBtn";
import { RootState } from "@store/store";
import { useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";

export default function VoiceCallMiniWindow() {
  const { activeConnection, serverID, channelID } = useSelector(
    (state: RootState) => state.media
  );
  const navigate = useNavigate();
  const location = useLocation();

  const isOnVoiceChannelPage = /^\/channels\/[^/]+\/v\/[^/]+$/.test(
    location.pathname
  );

  if (!activeConnection || isOnVoiceChannelPage) return null;

  return (
    <div className="w-[160px] h-[100px] bg-cst-gray-800 rounded-md flex justify-center items-center fixed bottom-4 right-4 z-999">
      <PrimaryBtn
        name={"Return"}
        onClick={() => navigate(`/channels/${serverID}/v/${channelID}`)}
      />
    </div>
  );
}
