import { useState } from "react";
import { useDispatch } from "react-redux";
import { useParams } from "react-router-dom";
import PrimaryBtn from "@components/buttons/PrimaryBtn";
import TextBtn from "@components/buttons/TextBtn";
import InputField from "@components/general/InputField";
import { addNotification, modalActions } from "@store/store";
import ModalTitle from "../general/ModalTitle";
import { createChannelGroup } from "@services/channelService";

export default function CreateChannelGroupModal() {
  const [groupName, setGroupName] = useState("");
  const dispatch = useDispatch();
  const { serverID } = useParams();

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (serverID) {
      try {
        await createChannelGroup(groupName, serverID, dispatch);
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : String(error);
        dispatch(addNotification({ type: "error", message: errorMessage }));
        return;
      }
      dispatch(modalActions.closeModal());
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <ModalTitle name="Channel group creation" />
      <div className="p-4 mt-4 w-80">
        <div className="mb-10">
          <InputField
            type={"text"}
            label={"GROUP NAME"}
            name={"channelGroup"}
            required={true}
            onChange={(event) => setGroupName(event.target.value)}
          />
        </div>
        <div className="flex justify-end gap-x-2">
          <TextBtn
            name="Cancel"
            onClick={() => dispatch(modalActions.closeModal())}
          />
          <PrimaryBtn name={"Create group"} onClick={handleSubmit} />
        </div>
      </div>
    </form>
  );
}
