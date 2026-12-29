import PrimaryBtn from "@components/buttons/PrimaryBtn";
import InputField from "@components/general/InputField";
import ServerImage from "@components/general/ServerImage";
import { ServerPermissionsEnum } from "@custom-types/types";
import PermissionChecker from "@features/auth/PermissionChecker";
import { confirmDialog } from "@features/confirm-dialog/confirmThunk";
import ImageUploader from "@features/image-upload/ImageUploader";
import { deleteServer, renameServer } from "@services/serverService";
import { AppDispatch, RootState } from "@store/store";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";

export default function ManageServerContent() {
  const { serverID } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();

  const { userID } = useSelector((state: RootState) => state.auth);
  const server = useSelector((state: RootState) => state?.server[serverID!]);

  const serverName = server?.serverName ?? "";
  const ownerID = server?.ownerID ?? "";

  const [newServerName, setNewServerName] = useState(serverName || "");
  const [editing, setEditing] = useState(false);

  return (
    <div className="p-2 flex gap-y-3 flex-col overflow-y-auto max-h-[90%] w-full">
      {editing && (
        <ImageUploader
          closeCreator={() => setEditing(false)}
          serverUpload={true}
        />
      )}
      <div className="flex gap-x-4 max-sm:flex-col items-center gap-y-4">
        <PermissionChecker
          permission={ServerPermissionsEnum.UPLOAD_SERVER_LOGO}
        >
          <ServerImage
            className="rounded-full"
            serverID={serverID}
            size={"image"}
            editable={true}
            onClick={() => setEditing(true)}
          />
        </PermissionChecker>
        <div className="flex items-end gap-x-2 flex-col w-full">
          <InputField
            type={"text"}
            label={"SERVER NAME"}
            name={"serverName"}
            required={true}
            value={newServerName}
            onChange={(event) => setNewServerName(event.target.value)}
          />
          <PrimaryBtn
            className="w-full mt-1.5"
            name={"Rename"}
            onClick={() => {
              if (serverName === newServerName) {
                console.log("Server name is the same");
                return;
              }
              renameServer(serverID, newServerName!, dispatch);
            }}
          />
        </div>
      </div>
      {ownerID === userID && (
        <div className="mt-4 w-full flex justify-end">
          <PrimaryBtn
            name={"Delete Server"}
            className="bg-error-500 hover:bg-error-700"
            onClick={async () => {
              const confirmed = await dispatch(
                confirmDialog({
                  message:
                    "Do you want to delete this server? It will remove all channels and messages forever.",
                })
              );
              if (confirmed) {
                await deleteServer(serverID, dispatch);
                navigate("/channels/me");
              }
            }}
          />
        </div>
      )}
    </div>
  );
}
