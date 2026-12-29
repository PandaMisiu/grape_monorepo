import { RootState, modalActions } from "@store/store";
import { useCallback, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useParams } from "react-router-dom";
import CreateChannelGroupModal from "../channels/CreateChannelGroupModal";
import CreateChannelModal from "../channels/CreateChannelModal";
import CreateServerModal from "../server/create/CreateServerModal";
import ServerInviteModal from "../server/server-invite/ServerInviteModal";
import EditChannelModal from "../channels/editChannel/EditChannelModal";
import ServerSettingsModal from "../server/settings/ServerSettingsModal";
import UserSettingsModal from "../user_settings/UserSettingsModal";
import EditMessageModal from "../editMessage/EditMessageModal";
import ChangeUsernameModal from "../server/change-username/ChangeUsernameModal";
import CreateOrJoinChoice from "../server/create/CreateOrJoinChoice";
import JoinServerModal from "../server/create/JoinServerModal";

export default function Modal() {
  const { serverID } = useParams();

  const { modalType, id, extraPayload } = useSelector(
    (state: RootState) => state.modal
  );
  const { channels } = useSelector((state: RootState) => {
    if (serverID && state.server[serverID]) {
      return state.server[serverID];
    }
    return { channels: [] };
  });

  const dispatch = useDispatch();

  const handleCloseModal = useCallback(() => {
    dispatch(modalActions.closeModal());
  }, [dispatch]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        handleCloseModal();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [handleCloseModal]);

  useEffect(() => {
    handleCloseModal();
  }, [handleCloseModal, serverID]);

  if (modalType === "none") {
    return <></>;
  }

  function renderModalContent() {
    switch (modalType) {
      case "createChannelGroup":
        return <CreateChannelGroupModal />;
      case "createChannel":
        return <CreateChannelModal selectedGroupID={id} />;
      case "createServer":
        return <CreateServerModal />;
      case "joinServer":
        return <JoinServerModal />;
      case "serverSettings":
        return <ServerSettingsModal />;
      case "serverInvite":
        return <ServerInviteModal />;
      case "editChannel":
        return (
          <EditChannelModal
            channelID={id}
            channelList={channels}
            groupID={extraPayload.groupID}
          />
        );
      case "userSettings":
        return <UserSettingsModal />;
      case "editMessage":
        return (
          <EditMessageModal
            messageID={String(extraPayload.messageID)}
            content={String(extraPayload.content)}
            destination={String(extraPayload.destination)}
            channelOrPM={extraPayload.channelOrPM as "channel" | "pm"}
          />
        );
      case "changeServerUsername":
        return (
          <ChangeUsernameModal
            userID={String(extraPayload.userID)}
            currentUsername={String(extraPayload.username)}
          />
        );
      case "createOrJoinServer":
        return <CreateOrJoinChoice />;
    }
  }

  return (
    <div
      className="fixed inset-0 bg-transparent flex justify-center items-center backdrop-brightness-50 z-100 backdrop-blur-sm"
      onMouseDown={handleCloseModal}
    >
      <div
        className="bg-cst-gray-700 rounded-md z-20 max-h-[90dvh] overflow-y-auto"
        onMouseDown={(e) => e.stopPropagation()}
      >
        {renderModalContent()}
      </div>
    </div>
  );
}
