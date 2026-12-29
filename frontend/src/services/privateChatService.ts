import { ChatMessageType, PrivateChat } from "@custom-types/types";
import { Dispatch } from "@reduxjs/toolkit";
import axios from "axios";
import { attachAccessToken } from "./tokenService";
import { privateChatActions } from "@store/store";

export async function fetchAndLoadPrivateChatMessages(
  chatID: string,
  setIsLoading: (loading: boolean) => void,
  dispatch: Dispatch
) {
  try {
    const response = await axios.get<ChatMessageType[]>(
      `http://localhost:8084/api/messages/pm`,
      {
        headers: {
          Authorization: attachAccessToken(),
        },
        params: {
          chatID: chatID,
        },
      }
    );
    dispatch(
      privateChatActions.setPrivateChatMessages({
        chatID: chatID,
        messages: response.data,
      })
    );
  } catch (error) {
    console.error("Error fetching messages:", error);
  } finally {
    setIsLoading(false);
  }
}

export async function fetchAndLoadPrivateChats(dispatch: Dispatch) {
  try {
    const response = await axios.get<PrivateChat[]>(
      `http://localhost:8084/api/messages/chats`,
      {
        headers: {
          Authorization: attachAccessToken(),
        },
      }
    );
    dispatch(privateChatActions.setPrivateChats(response.data));
  } catch (error) {
    console.error("Error fetching chats:", error);
  }
}
