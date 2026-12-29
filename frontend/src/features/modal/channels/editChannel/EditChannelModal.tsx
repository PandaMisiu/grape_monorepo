import MenuItem from "@components/general/MenuItem";
import { ChannelGroupType, ChannelSettingsItemType } from "@custom-types/types";
import ModalTitle from "@features/modal/general/ModalTitle";
import { useState } from "react";
import ChannelOptionsContent from "./ChannelOptionsContent";
import { deleteChannel, findChannelByID } from "@services/channelService";
import { useParams } from "react-router-dom";
import Icon from "@components/general/Icon";
import { useDispatch } from "react-redux";
import { AppDispatch, modalActions } from "@store/store";
import { confirmDialog } from "@features/confirm-dialog/confirmThunk";

type PropTypes = {
  channelID: string;
  groupID: string | unknown;
  channelList: ChannelGroupType[];
};

export default function EditChannelModal({
  channelID,
  groupID,
  channelList,
}: PropTypes) {
  const [currentItem, setCurrentItem] =
    useState<ChannelSettingsItemType>("manageChannel");
  const dispatch = useDispatch<AppDispatch>();

  const { serverID } = useParams();

  function handleItemChange(item: ChannelSettingsItemType) {
    setCurrentItem(item);
  }

  function renderSettingsContent(item: ChannelSettingsItemType) {
    switch (item) {
      case "manageChannel":
        return (
          <ChannelOptionsContent
            channelID={channelID}
            groupID={groupID}
            currentChannelName={
              findChannelByID(channelList, channelID)?.channelName
            }
          />
        );
      case "access":
        return <>ACCESS</>;
    }
  }

  return (
    <div className="fixed inset-0 bg-cst-gray-700 px-[15dvw] py-2">
      <div className="flex w-full h-full gap-x-2 ">
        <div className="flex flex-col h-full justify-center">
          <ul className="min-w-[240px] bg-cst-gray-800 rounded-lg p-2 flex flex-col gap-y-1 justify-center">
            <MenuItem
              onClick={() => handleItemChange("manageChannel")}
              selected={currentItem === "manageChannel"}
            >
              Manage Channel
            </MenuItem>
          </ul>
          <ul className="min-w-[240px] bg-cst-gray-800 rounded-lg p-2 flex flex-col gap-y-1 justify-center mt-2">
            <MenuItem
              className="hover:bg-error-500 transition"
              onClick={async () => {
                const confirmed = await dispatch(
                  confirmDialog({
                    message: "Do you want to delete this channel?",
                  })
                );
                if (confirmed) {
                  await deleteChannel(serverID, channelID, dispatch);
                  dispatch(modalActions.closeModal());
                }
              }}
            >
              <div className="flex items-center gap-x-2">
                <Icon>delete</Icon>
                <span className="text-center">Delete Channel</span>
              </div>
            </MenuItem>
          </ul>
        </div>
        <div className="flex-1 font-nunito text-font-secondary">
          <div className="pt-2">
            <ModalTitle name="Channel Settings" verbal={true} />
          </div>
          <div className="p-2 flex h-full">
            {renderSettingsContent(currentItem)}
          </div>
        </div>
      </div>
    </div>
  );
}
