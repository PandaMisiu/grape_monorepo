import axios from "axios";
import { attachAccessToken } from "./tokenService";

export async function uploadAvatar(croppedBlob: Blob) {
  try {
    const formData = new FormData();

    formData.append(
      "file",
      new File([croppedBlob], "avatar.jpg", { type: "image/jpeg" })
    );

    const response = await axios.post(
      "http://localhost:8086/api/images/avatar/upload",
      formData,
      {
        headers: {
          Authorization: attachAccessToken(),
        },
      }
    );

    console.log("Upload success:", response.data);
  } catch (err) {
    console.error("Upload failed:", err);
  }
}

export async function uploadServerImage(croppedBlob: Blob, serverID: string) {
  try {
    const formData = new FormData();
    formData.append(
      "file",
      new File([croppedBlob], "server.jpg", { type: "image/jpeg" })
    );
    formData.append("serverID", serverID);

    const response = await axios.post(
      "http://localhost:8086/api/images/server/upload",
      formData,
      {
        headers: {
          Authorization: attachAccessToken(),
          "Content-Type": "multipart/form-data",
        },
      }
    );

    console.log("Upload success:", response.data);
  } catch (err) {
    console.error("Upload failed:", err);
  }
}
