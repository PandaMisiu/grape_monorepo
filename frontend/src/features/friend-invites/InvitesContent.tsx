import PrimaryBtn from "@components/buttons/PrimaryBtn";
import InputField from "@components/general/InputField";
import { FriendInviteDTO } from "@custom-types/types";
import ModalSeparatorTitle from "@features/modal/general/ModalSeparatorTitle";
import { RootState, AppDispatch, addNotification } from "@store/store";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import FriendInviteListItem from "./FriendInviteListItem";
import {
  fetchAndLoadFriendInvites,
  inviteFriend,
} from "@services/friendsService";
import { useEnsureUsersFetched } from "@hooks/useEnsureUsersFetched";

export default function InvitesContent() {
  const { userID } = useSelector((state: RootState) => state.auth);
  const { username } = useSelector((state: RootState) => state.user);
  const dispatch = useDispatch<AppDispatch>();
  const { friendInvitesList } = useSelector(
    (state: RootState) => state.friends
  );
  const { users } = useSelector((state: RootState) => state.userRegistry);

  const [receiverUsername, setReceiverUsername] = useState("");

  useEffect(() => {
    fetchAndLoadFriendInvites(dispatch);
  }, [dispatch, userID]);

  const missingIDs = friendInvitesList
    ?.map((member: FriendInviteDTO) =>
      member.senderID === userID ? member.receiverID : member.senderID
    )
    ?.filter((id: string) => !(id in users));

  useEnsureUsersFetched(missingIDs);

  async function handleInviteFriend(e: React.FormEvent) {
    e.preventDefault();
    try {
      if (receiverUsername === username) {
        dispatch(
          addNotification({
            type: "error",
            message: "You cannot invite yourself",
          })
        );
        return;
      }
      await inviteFriend(userID, receiverUsername, setReceiverUsername);
    } catch {
      dispatch(
        addNotification({
          type: "error",
          message:
            "User with this username does not exist or you are already friends",
        })
      );
    }
  }

  return (
    <div className="flex flex-col p-4">
      <div className="px-3 mt-2">
        <ModalSeparatorTitle>Invite a friend</ModalSeparatorTitle>
      </div>
      <form
        className="flex items-end gap-x-2 mt-2 max-sm:flex-col max-sm:gap-y-2"
        onSubmit={handleInviteFriend}
      >
        <InputField
          type={"text"}
          label={"USERNAME"}
          name={"username"}
          value={receiverUsername}
          required={true}
          onChange={(event) => setReceiverUsername(event.target.value)}
        />
        <PrimaryBtn
          name={"Send Invite"}
          className="w-50 max-sm:w-full whitespace-nowrap"
          onClick={handleInviteFriend}
        />
      </form>
      <div className="px-3 mt-4 mb-2">
        <ModalSeparatorTitle>Friend Invites</ModalSeparatorTitle>
      </div>
      <ul className="h-full overflow-y-auto flex flex-col gap-y-1">
        {friendInvitesList.map((invite) => (
          <FriendInviteListItem
            key={invite.inviteID}
            inviteID={invite.inviteID}
            senderID={invite.senderID}
            receiverID={invite.receiverID}
          />
        ))}
      </ul>
    </div>
  );
}
