import { ServerPermissionsEnum } from "@custom-types/types";
import PermissionChecker from "@features/auth/PermissionChecker";
import { confirmDialog } from "@features/confirm-dialog/confirmThunk";
import ContextMenuItem from "@features/context-menu/ContextMenuItem";
import {
  banMember,
  getMembersMaxPosition,
  kickMember,
  leaveServer,
} from "@services/membersService";
import { AppDispatch, modalActions, RootState } from "@store/store";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

type PropTypes = {
  serverID: string;
  userID: string;
  setOpenUserID: (id: string | null) => void;
  setPos: (pos: { x: number; y: number } | null) => void;
};

export default function ContextMenuServerOptions({
  serverID,
  userID,
  setOpenUserID,
  setPos,
}: PropTypes) {
  const dispatch = useDispatch<AppDispatch>();
  const { ownerID } = useSelector((state: RootState) => state.server[serverID]);
  const currentUserID = useSelector((state: RootState) => state.auth.userID);
  const { members, roles, userMaxPosition } = useSelector(
    (state: RootState) => state.server[serverID!] || { members: [], roles: [] }
  );

  const member = members.find((m) => m.userID === userID);

  const [memberMaxPosition, setMemberMaxPosition] = useState<number | null>(
    null
  );

  useEffect(() => {
    if (!member) return;

    setMemberMaxPosition(getMembersMaxPosition(member, roles));
  }, [member, roles]);

  async function handleKickMember() {
    setPos(null);
    const confirmed = await dispatch(
      confirmDialog({
        message: "Do you want to kick this member?",
      })
    );
    if (confirmed) {
      await kickMember(serverID, userID, dispatch);
      setOpenUserID("");
    }
  }

  async function handleBanMember() {
    setPos(null);
    const confirmed = await dispatch(
      confirmDialog({
        message: "Do you want to ban this member?",
      })
    );
    if (confirmed) {
      await banMember(serverID, userID, dispatch);
      setOpenUserID("");
    }
  }

  async function handleLeaveServer() {
    setPos(null);
    const confirmed = await dispatch(
      confirmDialog({
        message: "Do you want to leave this server?",
      })
    );
    if (confirmed) {
      await leaveServer(serverID, dispatch);
      setOpenUserID("");
    }
  }

  async function handleChangeUsername() {
    dispatch(
      modalActions.openModal({
        modalType: "changeServerUsername",
        extraPayload: {
          username:
            member && member.serverUsername ? member.serverUsername : "",
          userID: member?.userID,
        },
      })
    );
    setOpenUserID("");
    setPos(null);
  }

  return (
    <>
      <ContextMenuItem
        label="Profile"
        onClick={() => {
          setOpenUserID(userID);
          setPos(null);
        }}
      />
      {(ownerID === currentUserID ||
        (ownerID !== userID &&
          currentUserID !== userID &&
          memberMaxPosition &&
          memberMaxPosition > userMaxPosition)) && (
        <>
          {ownerID !== userID &&
            memberMaxPosition &&
            memberMaxPosition > userMaxPosition && (
              <>
                <PermissionChecker
                  permission={ServerPermissionsEnum.KICK_MEMBERS}
                >
                  <ContextMenuItem label="Kick" onClick={handleKickMember} />
                </PermissionChecker>
                <PermissionChecker
                  permission={ServerPermissionsEnum.BAN_MEMBERS}
                >
                  <ContextMenuItem label="Ban" onClick={handleBanMember} />
                </PermissionChecker>
              </>
            )}

          <PermissionChecker permission={ServerPermissionsEnum.RENAME_MEMBERS}>
            <ContextMenuItem
              label="Change username"
              onClick={handleChangeUsername}
            />
          </PermissionChecker>
        </>
      )}

      {currentUserID === userID && ownerID !== userID && (
        <ContextMenuItem label="Leave" onClick={handleLeaveServer} />
      )}
    </>
  );
}
