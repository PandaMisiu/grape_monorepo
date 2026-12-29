import ModalTitle from "@features/modal/general/ModalTitle";
import ChangeUsernameContent from "./ChangeUsernameContent";

type PropTypes = {
  userID: string;
  currentUsername: string;
};

export default function ChangeUsernameModal({
  userID,
  currentUsername,
}: PropTypes) {
  return (
    <>
      <ModalTitle name={"Change Server Username"} />
      <div className="p-3 flex flex-col justify-center items-center min-w-[400px]">
        <ChangeUsernameContent
          userID={userID}
          currentUsername={currentUsername}
        />
      </div>
    </>
  );
}
