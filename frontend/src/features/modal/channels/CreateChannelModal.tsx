import PrimaryBtn from "@components/buttons/PrimaryBtn";
import TextBtn from "@components/buttons/TextBtn";
import InputField from "@components/general/InputField";
import SeparatorTitle from "@components/general/SeparatorTitle";
import ChannelGroupPicker from "@features/channels/components/ChannelGroupPicker";
import ChannelTypePicker from "@features/channels/components/ChannelTypePicker";
import { modalActions, RootState } from "@store/store";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import ModalTitle from "../general/ModalTitle";
import { createChannel } from "@services/channelService";

type Props = {
  selectedGroupID?: string;
};

export default function CreateChannelModal({ selectedGroupID }: Props) {
  const { serverID } = useParams();

  const [channelName, setChannelName] = useState("");
  const [channelType, setChannelType] = useState("");
  const [groupID, setGroupID] = useState("");
  const dispatch = useDispatch();
  const { channels } = useSelector(
    (state: RootState) => state.server[serverID!]
  );

  useEffect(() => {
    if (selectedGroupID) setGroupID(selectedGroupID);
  }, [selectedGroupID]);

  return (
    <>
      <ModalTitle name="Channel creation" />
      <div className="p-4 text-font-primary font-nunito w-100 max-sm:w-76">
        <InputField
          type={"text"}
          label={"CHANNEL GROUP NAME"}
          name={"channelGroup"}
          required={true}
          onChange={(event) => setChannelName(event.target.value)}
        />
        <SeparatorTitle>PICK CHANNEL TYPE</SeparatorTitle>
        <ChannelTypePicker
          name="type"
          handlePick={(event) => setChannelType(event.target.value)}
        />
        <SeparatorTitle>PICK CHANNEL GROUP</SeparatorTitle>
        <ChannelGroupPicker
          channelList={channels}
          initialSelectedChannelGroup={selectedGroupID}
          onChange={(event) => setGroupID(event.target.value)}
        />
        <div className="flex justify-end gap-x-2 mt-4">
          <TextBtn
            name="Cancel"
            onClick={() => dispatch(modalActions.closeModal())}
          />
          <PrimaryBtn
            name={"Create channel"}
            onClick={async (event) => {
              await createChannel(
                event,
                channelName,
                channelType,
                groupID,
                serverID,
                dispatch
              );
              dispatch(modalActions.closeModal());
            }}
          />
        </div>
      </div>
    </>
  );
}
