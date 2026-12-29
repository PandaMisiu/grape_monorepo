import PrimaryBtn from "@components/buttons/PrimaryBtn";
import InputField from "@components/general/InputField";
import ChannelGroupPicker from "@features/channels/components/ChannelGroupPicker";
import ModalSeparatorTitle from "@features/modal/general/ModalSeparatorTitle";
import {
  deleteChannelGroup,
  renameChannelGroup,
} from "@services/channelService";
import { RootState } from "@store/store";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";

export default function ManageChannelsContent() {
  const { serverID } = useParams();
  const dispatch = useDispatch();
  const { channels } = useSelector(
    (state: RootState) =>
      state?.server[serverID!] || { channels: [], ownerID: "" }
  );

  const [groupID, setGroupID] = useState("");
  const [groupName, setGroupName] = useState("");
  const [isGroupBoxChecked, setIsGroupBoxChecked] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (!channels) return;
    setGroupName(channels.find((c) => c.groupID === groupID)?.groupName ?? "");

    setIsGroupBoxChecked(false);
  }, [groupID, channels]);

  async function handleDeleteChannelGroup() {
    await deleteChannelGroup(groupID, serverID, isGroupBoxChecked, dispatch);

    setIsGroupBoxChecked(false);
    setGroupID("");
  }

  return (
    <div className="p-2 flex gap-y-3 flex-col overflow-y-auto max-h-[90%] w-full">
      <div>
        <div className="pl-3 mb-2 mt-4">
          <ModalSeparatorTitle>Manage Channel Groups</ModalSeparatorTitle>
        </div>
        <div className="flex flex-col w-full">
          <ChannelGroupPicker
            channelList={channels}
            onChange={(event) => setGroupID(event.target.value)}
          />
          <div className="flex justify-end gap-x-2">
            <PrimaryBtn
              name={"Delete"}
              onClick={() => handleDeleteChannelGroup()}
              disabled={!groupID}
              className={`${
                !groupID || !isGroupBoxChecked
                  ? "cursor-not-allowed opacity-50"
                  : "cursor-pointer hover:bg-error-700"
              } bg-error-500 font-nunito font-bold p-2 w-20 rounded-md hover:bg-error-500`}
            />
            <PrimaryBtn
              name={"Edit"}
              onClick={() => setIsEditing((prev) => !prev)}
              disabled={!groupID}
              className={`${
                !groupID && "!cursor-not-allowed !bg-cst-green-800"
              }`}
            />
          </div>
          {isEditing && (
            <div className="flex-1 py-2 mt-2 flex gap-x-2 items-end max-sm:flex-col max-sm:gap-y-2">
              <InputField
                type={"text"}
                label={"CHANNEL GROUP NAME"}
                name={"newGroupName"}
                value={groupName}
                required={true}
                onChange={(event) => setGroupName(event.target.value)}
              />
              <PrimaryBtn
                name={"Rename"}
                className="w-full"
                onClick={() =>
                  renameChannelGroup(groupID, groupName, serverID, dispatch)
                }
              />
            </div>
          )}
          <div className="bg-cst-gray-800 p-3 flex-1 rounded-md flex flex-col mt-2">
            <span>
              Deleting channel group will <strong>DELETE ALL</strong> related
              channels and their content.
            </span>
            <div className="flex items-center gap-x-4 justify-end p-2 max-sm:flex-col">
              <span>Please check the box that you agree to that:</span>
              <input
                id="deleteGroupCheckbox"
                type="checkbox"
                className="appearance-none hidden peer"
                onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
                  setIsGroupBoxChecked(event.target.checked)
                }
                checked={isGroupBoxChecked}
              />
              <label
                htmlFor="deleteGroupCheckbox"
                className={`border border-cst-gray-500 w-4 h-4 inline-block cursor-pointer rounded-sm relative ${
                  !isGroupBoxChecked && "hover:bg-cst-gray-700"
                } peer-checked:bg-cst-green-400`}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
