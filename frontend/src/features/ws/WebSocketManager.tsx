import {
  addNotification,
  AppDispatch,
  channelActions,
  friendsActions,
  privateChatActions,
  RootState,
  serverActions,
  userRegistryActions,
} from "@store/store";
import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setWebSocket, subscribeGlobal } from "./webSocketService";
import { FriendshipDTO, PrivateChat } from "@custom-types/types";
import { fetchUsersByIds } from "@store/slices/userRegistry";
import { useLocation, useNavigate } from "react-router-dom";
import useConnection from "@hooks/useConnection";

type PropTypes = {
  children: React.ReactNode;
};

const MAX_RETRIES = 5;

export default function WebSocketManager({ children }: PropTypes) {
  const wsURL = "ws://localhost:3000";

  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const location = useLocation();
  const { isOnline } = useConnection();

  const { userID } = useSelector((state: RootState) => state.auth);

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectRef = useRef<{ attempt: number; intentional: boolean }>({
    attempt: 0,
    intentional: false,
  });

  const connect = () => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) return;

    console.log("Trying to connect websocket");

    const ws = new WebSocket(wsURL);
    setWebSocket(ws);
    wsRef.current = ws;

    ws.onopen = () => {
      console.log("WS connected");
      reconnectRef.current.attempt = 0;
      subscribeGlobal(userID);
    };

    ws.onclose = () => {
      console.log("WS closed");

      // intentional close
      if (reconnectRef.current.intentional) {
        reconnectRef.current.intentional = false;
        return;
      }

      // no internet connection
      if (!isOnline) {
        console.log(" No internet, stop auto reconnect");
        return;
      }

      // retry logic
      if (reconnectRef.current.attempt < MAX_RETRIES) {
        const delay = Math.min(1000 * 2 ** reconnectRef.current.attempt, 15000);
        reconnectRef.current.attempt++;
        console.log(`Reconnecting in ${delay}ms`);
        setTimeout(connect, delay);
      } else {
        console.log("Max retries reached");
        dispatch(
          addNotification({ type: "error", message: "Connection lost" })
        );
      }
    };

    ws.onerror = (err) => console.error("WS error:", err);
    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      const { action, payload } = msg;
      switch (action) {
        case "channel-message-send":
          dispatch(channelActions.addMessage(payload));
          break;
        case "channel-message-delete":
          dispatch(
            channelActions.removeMessage({ messageID: payload.messageID })
          );
          break;
        case "channel-message-edit":
          dispatch(channelActions.editMessage({ message: payload }));
          break;
        case "private-message-send":
          dispatch(privateChatActions.addMessage(payload));
          if (!location.pathname.includes(payload.destinationID)) {
            dispatch(
              addNotification({
                type: "message",
                message: payload.content,
                userID: payload.userID,
                destinationID: payload.destinationID,
              })
            );
          }
          break;
        case "private-message-delete":
          dispatch(
            privateChatActions.removeMessage({
              chatID: payload.destinationID,
              messageID: payload.messageID,
            })
          );
          break;
        case "private-message-edit":
          dispatch(
            privateChatActions.editMessage({
              chatID: payload.destinationID,
              message: payload,
            })
          );
          break;
        case "private-chat-update": {
          const isUser1 =
            payload.user1ID === userID || payload.user2ID === payload.user1ID;
          const parsedChat: PrivateChat = {
            chatID: payload.chatID,
            friendID: isUser1 ? payload.user2ID : payload.user1ID,
            lastMessageSentAt: payload.lastMessageSentAt,
          };

          dispatch(privateChatActions.updatePrivateChat(parsedChat));
          break;
        }
        case "friend-private-chat-create":
          dispatch(privateChatActions.addPrivateChat(payload));
          break;
        case "friend-invite-send":
          dispatch(friendsActions.addFriendInvitesListElement(payload));
          break;
        case "friend-invite-accept": {
          const f: FriendshipDTO = payload.friendshipDTO;

          const isUser1 = f.user1ID === userID;

          const parsedFriendListElem = {
            friendshipID: f.friendshipID,
            friendID: isUser1 ? f.user2ID : f.user1ID,
          };

          dispatch(
            friendsActions.removeFriendInvitesListElement(payload.inviteID)
          );
          dispatch(friendsActions.addFriendsListElement(parsedFriendListElem));
          dispatch(
            fetchUsersByIds(Array.from(isUser1 ? f.user2ID : f.user1ID))
          );
          break;
        }
        case "friend-invite-reject":
          dispatch(
            friendsActions.removeFriendInvitesListElement(payload?.inviteID)
          );
          break;
        case "friend-remove":
          dispatch(
            friendsActions.removeFriendsListElement(payload.friendshipID)
          );
          break;
        case "channel-group-create":
          dispatch(
            serverActions.addChannelGroup({
              serverID: payload.serverID,
              group: payload,
            })
          );
          break;
        case "channel-group-delete":
          dispatch(
            serverActions.deleteChannelGroup({
              serverID: payload.serverID,
              groupID: payload.groupID,
            })
          );
          break;
        case "channel-group-rename":
          dispatch(
            serverActions.renameChannelGroup({
              serverID: payload.serverID,
              group: payload,
            })
          );
          break;
        case "channel-create":
          dispatch(
            serverActions.addChannel({
              serverID: payload.serverID,
              channel: payload,
            })
          );

          break;
        case "channel-delete":
          dispatch(
            serverActions.deleteChannel({
              serverID: payload.serverID,
              channelID: payload.channelID,
            })
          );
          break;
        case "channel-rename":
          dispatch(
            serverActions.renameChannel({
              serverID: payload.serverID,
              channel: payload,
            })
          );
          break;
        case "channel-reorder":
          dispatch(
            serverActions.setChannelList({
              serverID: payload[0].serverID,
              channels: payload,
            })
          );
          break;
        case "server-rename":
          dispatch(serverActions.renameServer(payload));
          break;
        case "server-delete":
          dispatch(serverActions.removeServer(payload.serverID));
          break;
        case "server-invite-generate":
          dispatch(
            serverActions.addInvite({
              serverID: payload.serverID,
              invite: payload,
            })
          );
          break;
        case "server-join":
          dispatch(
            serverActions.addMember({
              serverID: payload.serverID,
              member: payload,
            })
          );
          dispatch(fetchUsersByIds(Array.from(payload.userID)));
          break;
        case "server-username-change":
          dispatch(
            serverActions.changeServerUsername({
              serverID: payload.serverID,
              member: payload,
            })
          );
          break;
        // dto = {
        // serverID
        // member (userID, joinedAT)
        //}
        case "server-kick":
        case "server-leave":
          if (payload.member.userID === userID) {
            const onThatServer = location.pathname.startsWith(
              `/channels/${payload.serverID}`
            );

            if (onThatServer) {
              navigate("/channels/me");
            }

            dispatch(serverActions.removeServer(payload.serverID));
          } else {
            dispatch(
              serverActions.removeMember({
                serverID: payload.serverID,
                userID: payload.member.userID,
              })
            );
          }
          break;
        case "server-ban":
          if (payload.userID === userID) {
            dispatch(serverActions.removeServer(payload.serverID));
            navigate("/channels/me");
          } else {
            dispatch(
              serverActions.removeMember({
                serverID: payload.serverID,
                userID: payload.userID,
              })
            );
            dispatch(
              serverActions.addBan({ serverID: payload.serverID, ban: payload })
            );
          }
          break;
        case "server-unban":
          dispatch(
            serverActions.removeBan({
              serverID: payload.serverID,
              banID: payload.banID,
            })
          );
          break;
        case "server-role-create":
          dispatch(
            serverActions.addRole({ serverID: payload.serverID, role: payload })
          );
          break;
        case "server-role-edit":
          dispatch(
            serverActions.editRole({
              serverID: payload.serverID,
              role: payload,
            })
          );
          break;
        case "server-role-delete":
          dispatch(
            serverActions.deleteRole({
              serverID: payload.serverID,
              roleID: payload.roleID,
            })
          );
          dispatch(
            serverActions.updateMemberRoles({
              serverID: payload.serverID,
              roleID: payload.roleID,
            })
          );
          break;
        case "server-role-reorder": {
          const serverID = payload[0]?.serverID;
          dispatch(
            serverActions.setRolesList({
              serverID: serverID,
              roles: payload,
            })
          );
          break;
        }
        case "server-role-assign":
          dispatch(
            serverActions.assignRole({
              serverID: payload.serverID,
              assignData: payload,
            })
          );
          break;
        case "server-role-take":
          dispatch(
            serverActions.takeRole({
              serverID: payload.serverID,
              assignData: payload,
            })
          );
          break;
        case "user-data-update":
          dispatch(
            userRegistryActions.updateUser({
              userID: payload.userID,
              userData: {
                username: payload.username,
                displayUsername: payload.displayUsername,
              },
            })
          );
          break;
      }
    };
  };

  useEffect(() => {
    if (!userID || !isOnline) return;

    connect();

    return () => {
      console.log("Cleanup: closing WS intentionally");
      reconnectRef.current.intentional = true;
      wsRef.current?.close();
      wsRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userID, isOnline]);

  return <>{children}</>;
}
