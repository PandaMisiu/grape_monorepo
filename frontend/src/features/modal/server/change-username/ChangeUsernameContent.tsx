import PrimaryBtn from "@components/buttons/PrimaryBtn";
import InputField from "@components/general/InputField";
import { changeServerUsername } from "@services/membersService";
import { modalActions } from "@store/store";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { useParams } from "react-router-dom";

type PropTypes = {
  userID: string;
  currentUsername: string;
};

export default function ChangeUsernameContent({
  userID,
  currentUsername,
}: PropTypes) {
  const [serverUsername, setServerUsername] = useState(currentUsername);
  const dispatch = useDispatch();
  const { serverID } = useParams();

  function handleCancel(
    event: React.MouseEvent<HTMLButtonElement, MouseEvent>
  ) {
    event.preventDefault();
    dispatch(modalActions.closeModal());
  }

  async function handleChangeUsername(
    event: React.MouseEvent<HTMLButtonElement, MouseEvent>
  ) {
    event.preventDefault();
    if (!serverUsername || !serverID) return;
    await changeServerUsername(serverID, userID, serverUsername, dispatch);
    dispatch(modalActions.closeModal());
  }

  return (
    <div className="font-nunito text-font-primary flex w-full h-full flex-col gap-y-3">
      <InputField
        type={"text"}
        label={"SERVER USERNAME"}
        name={"server_username"}
        required={true}
        value={serverUsername}
        onChange={(event) => setServerUsername(event.target.value)}
      />
      <div className="flex gap-x-2 w-full">
        <PrimaryBtn
          name="Cancel"
          className="bg-error-500 hover:bg-error-700 flex-1"
          onClick={handleCancel}
        />
        <PrimaryBtn
          name="Save"
          className="flex-1"
          onClick={handleChangeUsername}
        />
      </div>
    </div>
  );
}
