import PrimaryBtn from "@components/buttons/PrimaryBtn";
import InputField from "@components/general/InputField";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@store/store";
import UserAvatar from "@components/general/UserAvatar";
import { changePassword, editUserData } from "@services/userService";
import ImageUploader from "@features/image-upload/ImageUploader";

export default function ManageAccountContent() {
  const { userID } = useSelector((state: RootState) => state.auth);
  const { displayUsername, username, email } = useSelector(
    (state: RootState) => state.user
  );

  const dispatch = useDispatch();
  const [editing, setEditing] = useState("");
  const [currentDisplayUsername, setCurrentDisplayUsername] =
    useState(displayUsername);
  const [currentUsername, setCurrentUsername] = useState(username);
  const [currentEmail, setCurrentEmail] = useState(email);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  function handleEdit(type: string) {
    if (type === editing) {
      setEditing("");

      return;
    }
    setEditing(type);

    setCurrentDisplayUsername(displayUsername);
    setCurrentUsername(username);
    setCurrentEmail(email);
  }

  return (
    <div className="p-2 flex gap-y-3 flex-col overflow-y-auto max-h-[90%] w-full">
      {editing === "avatar" && (
        <ImageUploader
          closeCreator={() => setEditing("")}
          serverUpload={false}
        />
      )}

      <div className="font-nunito flex flex-col bg-cst-gray-750 rounded-sm p-4 gap-y-2">
        <div className="flex w-full max-md:flex-col max-md:gap-y-2">
          <div className="mb-2 p-3 max-md:flex max-md:justify-center max-md:w-full">
            <UserAvatar
              size={"huge"}
              editable={true}
              onClick={() => setEditing("avatar")}
              userID={userID}
            />
          </div>
          <div className="flex flex-col justify-center gap-y-4 ml-6 max-md:ml-2 max-md:gap-y-2">
            <div className="flex justify-between">
              <div className="flex flex-col font-bold">
                <span className="text-font-muted">DISPLAY USERNAME:</span>
                <span className="text-font-primary font-medium">
                  {displayUsername}
                </span>
              </div>
            </div>

            <div className="flex justify-between">
              <div className="flex flex-col font-bold">
                <span className="text-font-muted">USERNAME:</span>
                <span className="text-font-primary font-medium">
                  {username}
                </span>
              </div>
            </div>

            <div className="flex justify-between">
              <div className="flex flex-col font-bold">
                <span className="text-font-muted">EMAIL:</span>
                <span className="text-font-primary font-medium">{email}</span>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-4 w-full flex flex-col gap-y-2">
          <PrimaryBtn
            name={"Edit data"}
            className="w-full"
            onClick={() => handleEdit("data")}
          />
          <PrimaryBtn
            name={"Change password"}
            className="w-full"
            onClick={() => handleEdit("password")}
          />
        </div>
      </div>

      {editing === "data" && (
        <div className="flex flex-col gap-y-2 mb-5">
          <div className="flex gap-x-2 w-full items-end max-sm:flex-col max-sm:gap-y-2">
            <InputField
              type={"text"}
              label={"DISPLAY USERNAME"}
              name={"displayUsername"}
              value={currentDisplayUsername}
              onChange={(event) =>
                setCurrentDisplayUsername(event.target.value)
              }
              required={true}
            />
            <InputField
              type={"text"}
              label={"USERNAME"}
              name={"username"}
              value={currentUsername}
              onChange={(event) => setCurrentUsername(event.target.value)}
              required={true}
            />
          </div>
          <InputField
            type={"text"}
            label={"EMAIL"}
            name={"email"}
            value={currentEmail}
            onChange={(event) => setCurrentEmail(event.target.value)}
            required={true}
          />
          <PrimaryBtn
            name={"Change"}
            onClick={() => {
              editUserData(
                userID,
                currentDisplayUsername,
                currentUsername,
                currentEmail,
                dispatch
              );
              setEditing("");
            }}
            className="w-full mt-2"
          />
        </div>
      )}

      {editing === "password" && (
        <div className="mb-5">
          <div className="flex flex-col gap-y-2 w-full items-end">
            <InputField
              type={"password"}
              label={"NEW PASSWORD"}
              name={"newPassword"}
              onChange={(event) => setNewPassword(event.target.value)}
              required={true}
            />
            <InputField
              type={"password"}
              label={"CONFIRM NEW PASSWORD"}
              name={"confirmPassword"}
              onChange={(event) => setConfirmPassword(event.target.value)}
              required={true}
            />
            <PrimaryBtn
              name={"Change"}
              className="w-full mt-2"
              onClick={() => {
                changePassword(userID, newPassword, confirmPassword);
                setEditing("");
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
