import VoiceChannelContent from "@features/voice-comm/VoiceChannelContent";
import { useParams } from "react-router-dom";

export default function VoiceChannelPage() {
  const { channelID } = useParams();
  return <VoiceChannelContent key={channelID} />;
}
