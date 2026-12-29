import { useState } from "react";
import axios from "axios";
import { useDispatch } from "react-redux";
import PrimaryBtn from "@components/buttons/PrimaryBtn";
import TextBtn from "@components/buttons/TextBtn";
import ErrorInfo from "@components/errors/ErrorInfo";
import InputField from "@components/general/InputField";
import { addNotification, modalActions, serverActions } from "@store/store";
import { attachAccessToken } from "@services/tokenService";
import { useNavigate } from "react-router-dom";

export default function JoinServerModalContent() {
  const [serverCode, setServerCode] = useState("");
  const [error, setError] = useState("");
  const dispatch = useDispatch();
  const navigate = useNavigate();

  async function handleJoin(event: React.MouseEvent<HTMLButtonElement>) {
    event.preventDefault();

    if (!serverCode) {
      setError("Insert invite code");
      return;
    }
    try {
      const response = await axios.post(
        "http://localhost:8083/api/server/join",
        { code: serverCode },
        {
          headers: {
            Authorization: attachAccessToken(),
          },
        }
      );
      dispatch(serverActions.addServer(response.data));
      dispatch(modalActions.closeModal());
      navigate(`/channels/${response.data.serverID}`);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        dispatch(
          addNotification({ type: "error", message: "Error joining server" })
        );
      }
    }
  }

  return (
    <div className="flex flex-col gap-y-4 items-center pb-3 w-80">
      <InputField
        type={"text"}
        label="INVITE CODE"
        name="inviteCode"
        required={true}
        onChange={(event) => setServerCode(event.target.value)}
      />
      <ErrorInfo error={error} />
      <div className="w-full flex justify-end gap-x-2">
        <TextBtn
          name="Cancel"
          onClick={() => dispatch(modalActions.closeModal())}
        />
        <PrimaryBtn name={"Join"} onClick={handleJoin}></PrimaryBtn>
      </div>
    </div>
  );
}
