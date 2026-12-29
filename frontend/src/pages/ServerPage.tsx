import {
  Outlet,
  useNavigate,
  useOutletContext,
  useParams,
} from "react-router-dom";
import {
  ModalType,
  ServerMember,
  ServerPermissionsEnum,
} from "@custom-types/types";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  AppDispatch,
  mediaActions,
  modalActions,
  RootState,
  serverActions,
  voiceActions,
} from "../store/store";
import MemberListItemServer from "@features/members/MemberListItemServer";
import IconBtn from "@components/buttons/IconBtn";
import MenuItem from "@components/general/MenuItem";
import HorizontalLine from "@components/lines/HorizontalLine";
import VerticalLine from "@components/lines/VerticalLine";
import NavBar from "@features/nav/NavBar";
import DropdownMenu from "@features/server/DropdownMenu";
import ServerTitle from "@features/server/ServerTitle";
import MainPanel from "@layouts/MainPanel";
import SidePanel from "@layouts/SidePanel";
import { getWebSocket, subscribeServer } from "@features/ws/webSocketService";
import { fetchAndLoadServerData } from "@services/serverService";
import PermissionChecker from "@features/auth/PermissionChecker";
import { MANAGE_SERVER_SETTINGS_PERMISSIONS } from "@features/modal/server/settings/roles/permissionUtils";
import { leaveServer } from "@services/membersService";
import { useEnsureUsersFetched } from "@hooks/useEnsureUsersFetched";
import { fetchUsersOnVoiceChannel } from "@services/channelService";
import { useVoice } from "@features/voice-comm/VoiceProvider";
import ChannelsContainer from "@features/channels/components/ChannelsContainer";
import ServerFallback from "@components/fallbacks/ServerFallback";
import SidePanelWrapper from "@layouts/SidePanelWrapper";
import useAutoCollapseSidePanel from "@hooks/useAutoCollapseSidePanel";
import HamburgerBtn from "@components/buttons/HamburgerBtn";
import { useCallControls } from "@hooks/useCallControls";

export default function ServerPage() {
  const { serverID } = useParams();
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const { areServersFetched } = useOutletContext<{
    areServersFetched: boolean;
  }>();
  const { joinCall } = useCallControls();

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [openUserID, setOpenUserID] = useState<string | null>(null);

  const server = useSelector((state: RootState) => state.server[serverID!]);
  const { sidePanelOpen } = useSelector((state: RootState) => state.ui);

  const {
    serverName,
    channels,
    members,
    isMemberListOpen,
    roles,
    selectedChannelID,
    ownerID,
    isDataFetched,
  } = server || {};

  const [isLoading, setIsLoading] = useState(!isDataFetched);

  const { users } = useSelector((state: RootState) => state.userRegistry);
  const { userID } = useSelector((state: RootState) => state.auth);

  const { remoteUsers } = useVoice();

  const channel = channels
    ?.flatMap((group) => group.channels)
    ?.find((channel) => channel?.channelID === selectedChannelID);

  function handleOpenModal(type: ModalType) {
    dispatch(modalActions.openModal({ modalType: type }));
    handleOpenSettings();
  }

  function handleOpenSettings() {
    setIsSettingsOpen((prev) => !prev);
  }

  const missingIDs = members
    ?.map((member: ServerMember) => member.userID)
    ?.filter((id: string) => !(id in users));

  useEnsureUsersFetched(missingIDs);

  useEffect(() => {
    if (!selectedChannelID) {
      const firstTextChannel = channels
        ?.flatMap((g) => g.channels)
        ?.find((c) => c.channelType === "TEXT");

      if (!firstTextChannel) return;

      dispatch(
        serverActions.setSelectedChannel({
          serverID: serverID!,
          channelID: firstTextChannel.channelID || "",
        })
      );
    }
  }, [dispatch, selectedChannelID, serverID, channels]);

  useEffect(() => {
    const channel = channels
      ?.flatMap((g) => g.channels)
      ?.find((c) => c.channelID === selectedChannelID);

    if (!channel) return;

    switch (channel.channelType) {
      case "TEXT":
        navigate(`/channels/${serverID}/t/${channel.channelID}`);
        break;
      case "VOICE":
        navigate(`/channels/${serverID}/v/${channel.channelID}`);
        joinCall(channel.channelID);
        dispatch(mediaActions.setServerID(serverID || ""));
        dispatch(mediaActions.setChannelID(channel.channelID));
        break;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, serverID, selectedChannelID]);

  useEffect(() => {
    if (!serverID) return;
    setIsLoading(true);

    async function load() {
      await fetchAndLoadServerData(serverID!, dispatch);
      setIsLoading(false);
    }

    if (!isDataFetched) {
      load();
    } else {
      setIsLoading(false);
    }
    setIsSettingsOpen(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serverID, dispatch]);

  useEffect(() => {
    if (!serverID) return;

    const interval = setInterval(() => {
      const ws = getWebSocket();
      if (ws && ws.readyState === WebSocket.OPEN) {
        subscribeServer(serverID);
        clearInterval(interval);
      }
    }, 300);

    return () => clearInterval(interval);
  }, [serverID]);

  useEffect(() => {
    if (!serverID || !isDataFetched || !members || !roles) return;

    dispatch(
      serverActions.updateUserPermissionsAndRoles({
        serverID: serverID,
        userID: userID,
      })
    );
  }, [dispatch, roles, members, userID, serverID, isDataFetched, ownerID]);
  useEffect(() => {
    if (!channels || channels.length === 0 || !serverID) return;

    const voiceChannels = channels.flatMap((group) =>
      group.channels.filter((c) => c.channelType === "VOICE")
    );

    dispatch(
      voiceActions.setChannels({
        channels: voiceChannels.map((c) => ({
          channelID: c.channelID,
          userCount: null,
        })),
      })
    );

    voiceChannels
      .map((c) => c.channelID)
      .forEach((channelID) => {
        fetchUsersOnVoiceChannel(channelID, dispatch);
      });
  }, [channels, dispatch, serverID, remoteUsers]);

  useEffect(() => {
    setIsSettingsOpen(false);
  }, [sidePanelOpen]);

  useAutoCollapseSidePanel();

  if (isLoading || !members) {
    return <ServerFallback />;
  }

  return (
    <>
      <div
        id="server-root"
        className="h-dvh w-dvw bg-background flex relative text-font-primary"
      >
        <NavBar areServersFetched={areServersFetched} />
        <SidePanelWrapper>
          <SidePanel>
            <div
              onClick={handleOpenSettings}
              className="w-full min-h-14 flex items-center px-5.5 pr-5 hover:bg-cst-gray-600 relative cursor-pointer justify-between select-none transition"
            >
              <ServerTitle name={serverName} />
              <div className="min-w-8 flex justify-center">
                {isSettingsOpen ? (
                  <IconBtn
                    icon="close"
                    className="text-font-muted hover:text-font-primary"
                    iconSize="xl"
                  />
                ) : (
                  <IconBtn
                    icon="stat_minus_1"
                    className="text-font-muted hover:text-font-primary"
                  />
                )}
              </div>
            </div>
            <VerticalLine />
            {isSettingsOpen && (
              <>
                <div
                  className="fixed inset-0 bg-transparent z-70"
                  onClick={handleOpenSettings}
                ></div>
                <DropdownMenu>
                  <PermissionChecker
                    permission={ServerPermissionsEnum.GENERATE_INVITE}
                  >
                    <MenuItem
                      children="Invite friends"
                      onClick={() => handleOpenModal("serverInvite")}
                    />
                  </PermissionChecker>
                  <PermissionChecker
                    somePermissions={MANAGE_SERVER_SETTINGS_PERMISSIONS}
                  >
                    <MenuItem
                      children="Settings"
                      onClick={() => handleOpenModal("serverSettings")}
                    />
                  </PermissionChecker>
                  <PermissionChecker
                    permission={ServerPermissionsEnum.MANAGE_CHANNELS}
                  >
                    <MenuItem
                      children="Create channel group"
                      onClick={() => handleOpenModal("createChannelGroup")}
                    />
                    <MenuItem
                      children="Create channel"
                      onClick={() => handleOpenModal("createChannel")}
                    />
                  </PermissionChecker>
                  {ownerID !== userID && (
                    <>
                      <MenuItem
                        children="Leave server"
                        className="hover:bg-error-500"
                        onClick={() =>
                          serverID && leaveServer(serverID, dispatch)
                        }
                      />
                    </>
                  )}
                </DropdownMenu>
              </>
            )}
            <div className="overflow-y-auto select-none h-full flex flex-col gap-y-1 p-2.5">
              <ChannelsContainer channels={channels} />
            </div>
          </SidePanel>
        </SidePanelWrapper>
        <div className="flex-1 flex gap-y-2.5">
          <div className="flex w-full h-full gap-x-1 flex-1">
            <MainPanel>
              <>
                <div className="min-h-14 max-h-14 w-full flex-1 flex items-center justify-between px-5">
                  <div
                    className={`font-nunito font-bold text-font-muted flex items-center justify-start gap-x-4 transform transition-all ${
                      sidePanelOpen &&
                      "max-md:translate-x-[240px] max-sm:translate-x-[180px]"
                    }`}
                  >
                    <HamburgerBtn />
                    {channel?.channelName}
                  </div>
                  <IconBtn
                    icon="group"
                    iconSize="xl"
                    className="hover:text-font-muted max-sm:hidden"
                    onClick={() =>
                      dispatch(serverActions.toggleMemberList(serverID!))
                    }
                  />
                </div>
                <VerticalLine />
                <div className="h-[calc(100%-64px)] w-full flex justify-end">
                  <Outlet />
                  {isMemberListOpen && (
                    <>
                      <HorizontalLine />
                      <ul className="max-w-[240px] min-w-[240px] h-full bg-cst-gray-700 rounded-lg flex flex-col gap-y-0.5 overflow-y-auto p-1 max-sm:hidden">
                        {members.map((member: ServerMember) => (
                          <MemberListItemServer
                            key={member.userID}
                            userID={member.userID}
                            openUserID={openUserID}
                            setOpenUserID={setOpenUserID}
                          />
                        ))}
                      </ul>
                    </>
                  )}
                </div>
              </>
            </MainPanel>
          </div>
        </div>
      </div>
    </>
  );
}
