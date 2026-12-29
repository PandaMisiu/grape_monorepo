import { attachAccessToken } from "@services/tokenService";
import store from "@store/store";
import axios from "axios";
import { LoaderFunctionArgs } from "react-router-dom";

export async function voiceLoader({ params }: LoaderFunctionArgs) {
  const { channelID } = params;
  const userID = store.getState().auth.userID;

  const res = await axios.get(
    `http://localhost:8085/api/voice/token?channelID=${channelID}&userID=${userID}`,
    {
      headers: {
        Authorization: attachAccessToken(),
      },
    }
  );

  return { token: res.data };
}
