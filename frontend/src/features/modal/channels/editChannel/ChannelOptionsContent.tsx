import { useState } from "react";
import { useParams } from "react-router-dom";
import PrimaryBtn from "@components/buttons/PrimaryBtn";
import InputField from "@components/general/InputField";
import { renameChannel } from "@services/channelService";
import ModalSeparatorTitle from "@features/modal/general/ModalSeparatorTitle";
import { useDispatch } from "react-redux";

type PropTypes = {
  channelID: string;
  groupID: string | unknown;
  currentChannelName: string | undefined;
};

export default function ChannelOptionsContent({
  channelID,
  groupID,
  currentChannelName,
}: PropTypes) {
  const [channelName, setChannelName] = useState(currentChannelName || "");
  const { serverID } = useParams();
  const dispatch = useDispatch();

  return (
    <>
      <div className="font-nunito text-font-primary min-w-80 p-3 mb-4">
        <div className="pl-3 mb-2">
          <ModalSeparatorTitle>Rename Channel</ModalSeparatorTitle>
        </div>
        <div className="flex items-end gap-x-2">
          <InputField
            type={"text"}
            label={"CHANNEL NAME"}
            name={"newChannelName"}
            required={true}
            value={channelName}
            onChange={(event) => setChannelName(event?.target.value)}
          />
          <PrimaryBtn
            name={"Rename"}
            onClick={async () => {
              await renameChannel(
                channelName,
                channelID,
                groupID,
                serverID,
                dispatch
              );
            }}
          />
        </div>
      </div>
    </>
  );
}
