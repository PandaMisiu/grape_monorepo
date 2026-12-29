import { attachAccessToken } from "@services/tokenService";
import axios from "axios";

export async function fetchSimpleUserData(userID: string) {
  const response = await axios.get(
    `http://localhost:8082/api/users/simple/${userID}`,
    {
      headers: {
        Authorization: attachAccessToken(),
      },
    }
  );
  return response.data;
}

export async function fetchExtendedUserData(userID: string) {
  const response = await axios.get(
    `http://localhost:8082/api/users/extended/${userID}`,
    {
      headers: {
        Authorization: attachAccessToken(),
      },
    }
  );
  return response.data;
}

export async function fetchFullUserData(userID: string) {
  const response = await axios.get(
    `http://localhost:8082/api/users/full/${userID}`,
    {
      headers: {
        Authorization: attachAccessToken(),
      },
    }
  );
  return response.data;
}
