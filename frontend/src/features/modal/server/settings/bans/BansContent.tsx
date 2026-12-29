import { attachAccessToken } from "@services/tokenService";
import { RootState, serverActions } from "@store/store";
import axios from "axios";
import { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useParams } from "react-router-dom";
import BanListItem from "./BanListItem";
import { useEnsureUsersFetched } from "@hooks/useEnsureUsersFetched";

export default function BansContent() {
  const { serverID } = useParams();
  const { bans } = useSelector((state: RootState) => state.server[serverID!]);
  const dispatch = useDispatch();

  useEffect(() => {
    async function fetchInvites() {
      const response = await axios.get(
        `http://localhost:8083/api/members/bans?serverID=${serverID}`,
        {
          headers: {
            Authorization: attachAccessToken(),
          },
        }
      );

      dispatch(
        serverActions.setBanList({
          serverID: serverID!,
          bans: response.data,
        })
      );
    }

    fetchInvites();
  }, [dispatch, serverID]);

  const missingIDs = bans.map((b) => b.userID);
  useEnsureUsersFetched(missingIDs);

  return (
    <div className="flex flex-col h-full w-full gap-y-2">
      <ul className="w-full max-h-[70%] overflow-y-auto flex flex-col gap-y-1">
        {bans.length === 0 && <div>No bans...</div>}
        {bans.map((ban) => (
          <BanListItem
            key={ban.banID}
            banID={ban.banID}
            serverID={serverID!}
            userID={ban.userID}
            bannedBy={ban.bannedBy}
            bannedAt={ban.bannedAt}
          />
        ))}
      </ul>
    </div>
  );
}
