import { useState } from "react";
import axios from "axios";
import { useDispatch } from "react-redux";
import { validateAnyName } from "@services/validationService";
import PrimaryBtn from "@components/buttons/PrimaryBtn";
import TextBtn from "@components/buttons/TextBtn";
import InputField from "@components/general/InputField";
import { addNotification, modalActions, serverActions } from "@store/store";
import { attachAccessToken } from "@services/tokenService";
import { useNavigate } from "react-router-dom";
import { subscribeServer } from "@features/ws/webSocketService";

export default function CreateServerModalContent() {
  const [serverName, setServerName] = useState("");
  const dispatch = useDispatch();
  const navigate = useNavigate();

  async function handleCreate(event: React.FormEvent) {
    event.preventDefault();

    if (!validateAnyName(serverName)) {
      dispatch(
        addNotification({ type: "error", message: "Invalid server name" })
      );
      return;
    }
    try {
      const response = await axios.post(
        "http://localhost:8083/api/server/create",
        { serverName: serverName },
        {
          headers: {
            Authorization: attachAccessToken(),
          },
        }
      );

      console.log(response.data);

      dispatch(serverActions.addServer(response.data));
      dispatch(modalActions.closeModal());
      subscribeServer(response.data.serverID);
      navigate(`/channels/${response.data.serverID}`);
    } catch (error) {
      console.error(error);
      dispatch(
        addNotification({ type: "error", message: "Server creation failed" })
      );
    }
  }

  return (
    <>
      <form
        className="flex flex-col gap-y-4 items-center pb-3 w-80"
        onSubmit={handleCreate}
      >
        <InputField
          type={"text"}
          label={"SERVER NAME"}
          name={"server-name"}
          required={true}
          onChange={(event) => setServerName(event.target.value)}
        />
        <div className="w-full flex justify-end gap-x-2">
          <TextBtn
            name="Cancel"
            onClick={(e) => {
              e.preventDefault();
              dispatch(modalActions.closeModal());
            }}
          />
          <PrimaryBtn
            type="submit"
            name={"Create"}
            onClick={handleCreate}
          ></PrimaryBtn>
        </div>
      </form>
    </>
  );
}
