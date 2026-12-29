import { FriendshipDTO } from "@custom-types/types";
import axios from "axios";
import { attachAccessToken } from "./tokenService";
import { Dispatch } from "@reduxjs/toolkit";
import { friendsActions } from "@store/store";

export async function fetchAndLoadFriendList(
  userID: string,
  dispatch: Dispatch
) {
  try {
    const response = await axios.get(`http://localhost:8082/api/friends`, {
      headers: {
        Authorization: attachAccessToken(),
      },
    });
    dispatch(
      friendsActions.setFriendsList(
        response.data.map((f: FriendshipDTO) => {
          return {
            friendshipID: f.friendshipID,
            friendID: f.user1ID === userID ? f.user2ID : f.user1ID,
          };
        })
      )
    );
  } catch (error) {
    console.error("Error fetching friend list:", error);
  }
}

export async function fetchAndLoadFriendInvites(dispatch: Dispatch) {
  try {
    const friendInvites = (
      await axios.get(`http://localhost:8082/api/friends/invites`, {
        headers: {
          Authorization: attachAccessToken(),
        },
      })
    ).data;

    dispatch(friendsActions.setFriendInvitesList(friendInvites));
  } catch (e) {
    console.error("Error fetching friend invites:", e);
  }
}

export async function inviteFriend(
  userID: string,
  receiverUsername: string,
  setInviteUsername?: (username: string) => void
) {
  const body = {
    senderID: userID,
    receiverUsername: receiverUsername,
  };
  const res = await axios.post(
    "http://localhost:8082/api/friends/invite",
    body,
    {
      headers: {
        Authorization: attachAccessToken(),
      },
    }
  );
  if (setInviteUsername) setInviteUsername("");
  console.log(res.data);
}

export async function acceptFriendInvite(
  inviteID: string,
  user1ID: string,
  user2ID: string
) {
  const body = {
    inviteID: inviteID,
    user1ID: user1ID,
    user2ID: user2ID,
  };

  const res = await axios.post(
    "http://localhost:8082/api/friends/invite/accept",
    body,
    {
      headers: {
        Authorization: attachAccessToken(),
      },
    }
  );

  console.log(res.data);
}

export async function rejectFriendInvite(inviteID: string) {
  const res = await axios.patch(
    `http://localhost:8082/api/friends/invite/reject/${inviteID}`,
    {},
    {
      headers: {
        Authorization: attachAccessToken(),
      },
    }
  );

  console.log(res.data);
}

export async function removeFriend(friendshipID: string) {
  const res = await axios.delete(
    `http://localhost:8082/api/friends?friendshipID=${friendshipID}`,
    {
      headers: {
        Authorization: attachAccessToken(),
      },
    }
  );

  console.log(res.data);
}
