import axios from "axios";
import { useEffect } from "react";
import { useParams } from "react-router-dom";
import InviteListItem from "./InviteListItem";
import { RootState, serverActions } from "@store/store";
import { useDispatch, useSelector } from "react-redux";
import { attachAccessToken } from "@services/tokenService";

export default function InvitesContent() {
  const { serverID } = useParams();
  const { invites } = useSelector(
    (state: RootState) => state.server[serverID!]
  );
  const dispatch = useDispatch();

  useEffect(() => {
    async function fetchInvites() {
      const response = await axios.get(
        `http://localhost:8083/api/server/invites?serverID=${serverID}`,
        {
          headers: {
            Authorization: attachAccessToken(),
          },
        }
      );

      dispatch(
        serverActions.setInvitesList({
          serverID: serverID!,
          invites: response.data,
        })
      );
    }

    fetchInvites();
  }, [dispatch, serverID]);

  if (!invites)
    return (
      <div className="font-nunito font-bold text-font-muted flex justify-center items-center w-full">
        No Invites
      </div>
    );

  return (
    <div className="flex flex-col h-full w-full gap-y-2">
      <ul className="w-full overflow-y-auto flex flex-col gap-y-1">
        {invites.length === 0 && <div>No invites...</div>}
        {invites.map((invite) => (
          <InviteListItem
            key={invite.inviteID}
            inviteID={invite.inviteID}
            code={invite.code}
            createdBy={invite.createdBy}
            createdAt={invite.createdAt}
            expiresAt={invite.expiresAt}
            serverID={invite.serverID}
          />
        ))}
      </ul>
    </div>
  );
}
