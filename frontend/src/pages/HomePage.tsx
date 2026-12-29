import SidePanelBtn from "@components/buttons/SidePanelBtn";
import VerticalLine from "@components/lines/VerticalLine";
import FriendsContent from "@features/friends/FriendsContent";
import InvitesContent from "@features/friend-invites/InvitesContent";
import PrivateChats from "@features/pm-sidebar/PrivateChats";
import NavBar from "@features/nav/NavBar";
import MainPanel from "@layouts/MainPanel";
import SidePanel from "@layouts/SidePanel";
import { useEffect, useState } from "react";
import { Outlet, useOutletContext, useParams } from "react-router-dom";
import { fetchAndLoadFriendList } from "@services/friendsService";
import { useDispatch, useSelector } from "react-redux";
import {
  AppDispatch,
  friendsActions,
  RootState,
  setSidePanelOpen,
  userRegistryActions,
} from "@store/store";
import { fetchAndLoadPrivateChats } from "@services/privateChatService";
import LoadingPage from "./LoadingPage";
import { useEnsureUsersFetched } from "@hooks/useEnsureUsersFetched";
import { subscribePM } from "@features/ws/webSocketService";
import Icon from "@components/general/Icon";
import useAutoCollapseSidePanel from "@hooks/useAutoCollapseSidePanel";
import SidePanelWrapper from "@layouts/SidePanelWrapper";
import HamburgerBtn from "@components/buttons/HamburgerBtn";
import useWindowWidth from "@hooks/useWindowWidth";

export default function HomePage() {
  const { chatID } = useParams();
  const { areServersFetched } = useOutletContext<{
    areServersFetched: boolean;
  }>();

  const dispatch = useDispatch<AppDispatch>();
  const width = useWindowWidth();

  const [currentTab, setCurrentTab] = useState("friends");
  const [missingIDs, setMissingIDs] = useState<string[] | undefined>([]);

  const { sidePanelOpen } = useSelector((state: RootState) => state.ui);
  const { userID } = useSelector((state: RootState) => state.auth);
  const { displayUsername, username } = useSelector(
    (state: RootState) => state.user
  );
  const { friendsList, isDataFetched } = useSelector(
    (state: RootState) => state.friends
  );
  const [isLoading, setIsLoading] = useState(!isDataFetched);

  const { chats } = useSelector((state: RootState) => state.privateChat);
  const { users } = useSelector((state: RootState) => state.userRegistry);
  const friendID = chats?.find((f) => f.chatID === chatID)?.friendID;

  useEffect(() => {
    async function load() {
      await fetchAndLoadFriendList(userID, dispatch);
      await fetchAndLoadPrivateChats(dispatch);
      dispatch(friendsActions.setIsDataFetched(true));
      setIsLoading(false);
    }

    if (!isDataFetched) {
      load();
    }
  }, [dispatch, isDataFetched, userID]);

  useEffect(() => {
    if (!chats || chats.length === 0) return;

    chats.forEach((chat) => {
      subscribePM(chat.chatID);
    });
  }, [chats]);

  useEffect(() => {
    function getMissingIDs() {
      if (
        (!friendsList || friendsList.length === 0) &&
        (!chats || chats.length === 0)
      )
        return;

      const friendIDsFromFriends = friendsList.map((f) => f.friendID);
      const friendIDsFromChats = chats.map((c) => c.friendID);

      const allFriendIDs = Array.from(
        new Set([...friendIDsFromFriends, ...friendIDsFromChats])
      );

      return allFriendIDs.filter((id: string) => !(id in users));
    }

    setMissingIDs(getMissingIDs());
  }, [chats, friendsList, users]);

  useEnsureUsersFetched(missingIDs || []);

  useEffect(() => {
    dispatch(
      userRegistryActions.addDefaultUser({
        userID,
        userData: { username, displayUsername },
      })
    );
  }, [userID, dispatch, username, displayUsername]);

  useEffect(() => {
    if (!chatID) {
      setCurrentTab("friends");
      return;
    }
    setCurrentTab(chatID);
  }, [chatID]);

  function renderTabTitle() {
    switch (currentTab) {
      case "friends":
        return <span>Friends</span>;
      case "invites":
        return <span>Invites</span>;
      case chatID: {
        if (friendID) return <span>{users[friendID]?.displayUsername}</span>;
      }
    }
  }

  function renderContent() {
    if (chatID) return <Outlet />;

    switch (currentTab) {
      case "friends":
        return <FriendsContent setCurrentTab={setCurrentTab} />;
      case "invites":
        return <InvitesContent />;
      default:
        return null;
    }
  }

  function handleTabChange(tab: string) {
    setCurrentTab(tab);
    if (sidePanelOpen && width < 768) dispatch(setSidePanelOpen(false));
  }

  useAutoCollapseSidePanel();

  if (isLoading) return <LoadingPage />;

  return (
    <div className="h-dvh w-dvw bg-background flex">
      <NavBar areServersFetched={areServersFetched} />
      <SidePanelWrapper>
        <SidePanel>
          <div className="w-full min-h-14 flex items-center px-5.5 select-none">
            <h1 className="font-nunito text-font-primary text-2xl text-center m-3 font-bold select-none flex-1">
              GRAPE
            </h1>
          </div>
          <div className="mb-4 px-2 flex flex-col gap-y-0.5">
            <SidePanelBtn
              className={`mt-1 ${
                currentTab === "friends" && "!bg-cst-gray-525 text-font-primary"
              }`}
              onClick={() => handleTabChange("friends")}
            >
              <>
                <Icon className={"!text-lg"}>group</Icon>
                <span className="ml-2 text-base">Friends</span>
              </>
            </SidePanelBtn>
            <SidePanelBtn
              className={`${
                currentTab === "invites" && "!bg-cst-gray-525 text-font-primary"
              }`}
              onClick={() => handleTabChange("invites")}
            >
              <>
                <Icon className={"!text-lg"}>group_add</Icon>
                <span className="ml-2 text-base">Invites</span>
              </>
            </SidePanelBtn>
          </div>
          <PrivateChats
            currentTab={currentTab}
            setCurrentTab={handleTabChange}
          />
        </SidePanel>
      </SidePanelWrapper>
      <div className="h-full w-full flex gap-x-1 flex-1">
        <MainPanel>
          <div className="min-h-14 max-h-14 w-full flex items-center px-5 flex-1">
            <span
              className={`font-nunito text-font-muted font-bold text-lg mr-4 flex items-center gap-x-4 transform transition-all ${
                sidePanelOpen &&
                "max-md:translate-x-[240px] max-sm:translate-x-[180px]"
              }`}
            >
              <HamburgerBtn />
              {renderTabTitle()}
            </span>
          </div>
          <VerticalLine />
          <div className="h-[calc(100%-64px)]">{renderContent()}</div>
        </MainPanel>
      </div>
    </div>
  );
}
