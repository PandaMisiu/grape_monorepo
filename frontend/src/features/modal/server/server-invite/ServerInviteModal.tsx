import { useState } from "react";
import ModalTitle from "../../general/ModalTitle";
import ServerInviteRadioItem from "./ServerInviteRadioItem";
import axios from "axios";
import { useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import PrimaryBtn from "@components/buttons/PrimaryBtn";
import ErrorInfo from "@components/errors/ErrorInfo";
import { RootState } from "@store/store";
import { attachAccessToken } from "@services/tokenService";

export default function ServerInviteModal() {
  const params = useParams();
  const serverID = params.serverID;
  const userID = useSelector((state: RootState) => state.auth.userID);
  const [inviteCode, setInviteCode] = useState<string>("");
  const [codeDuration, setCodeDuration] = useState<string>("");
  const [error, setError] = useState<string>("");

  async function copyToClipboard() {
    try {
      if (!inviteCode) return;
      await navigator.clipboard.writeText(inviteCode);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  }

  async function generateInviteCode() {
    if (!serverID) {
      setError("Server ID is missing.");
      return;
    }
    if (!userID) {
      setError("User ID is missing.");
      return;
    }
    if (!codeDuration) {
      setError("Select a duration for the invite code.");
      return;
    }

    const response = await axios.post(
      "http://localhost:8083/api/server/invite/generate",
      {
        serverID: serverID,
        userID: userID,
        duration: codeDuration,
      },
      {
        headers: {
          Authorization: attachAccessToken(),
        },
      }
    );

    setInviteCode(response.data);
  }

  return (
    <div className="flex flex-col min-w-[360px] mb-2 pb-4 font-nunito">
      <ModalTitle name="Invite friends" />
      <div className="flex flex-col gap-y-3 items-center mt-10">
        <div>
          <div className="flex flex-col">
            <span className="text-font-secondary text-sm font-bold select-none">
              CODE
            </span>
            <div className="min-w-50 h-16 p-3 bg-cst-gray-800 rounded-lg flex justify-center items-center">
              <span
                onClick={copyToClipboard}
                className="text-font-primary text-3xl cursor-pointer"
              >
                {inviteCode}
              </span>
            </div>
          </div>
          <div className="w-full mt-3">
            <span className="text-font-secondary text-sm font-bold select-none">
              DURATION
            </span>
            <div className="h-12 flex w-full gap-x-1">
              <ServerInviteRadioItem
                id={"3h"}
                name={"duration"}
                value={"3h"}
                label={"3h"}
                onChange={(event) => setCodeDuration(event.target.value)}
              />
              <ServerInviteRadioItem
                id={"1d"}
                name={"duration"}
                value={"1d"}
                label={"1d"}
                onChange={(event) => setCodeDuration(event.target.value)}
              />
              <ServerInviteRadioItem
                id={"inf"}
                name={"duration"}
                value={"inf"}
                label={"inf"}
                onChange={(event) => setCodeDuration(event.target.value)}
              />
            </div>
          </div>
        </div>
        <div className="min-h-8">
          <ErrorInfo error={error} />
        </div>
        <PrimaryBtn name={"Generate code"} onClick={generateInviteCode} />
      </div>
    </div>
  );
}
