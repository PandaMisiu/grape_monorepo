import UserAvatar from "@components/general/UserAvatar";
import { useEffect, useState } from "react";

type PropTypes = {
  children: React.ReactNode;
  displayName: string;
  cameraOn: boolean;
  userID: string;
};

export default function ParticipantTile({
  children,
  displayName,
  cameraOn,
  userID,
}: PropTypes) {
  const [isCameraOn, setIsCameraOn] = useState(false);
  useEffect(() => {
    setIsCameraOn(cameraOn);
  }, [cameraOn]);

  return (
    <li className="flex-1 w-full h-full rounded-sm font-nunito relative overflow-none flex justify-center items-center">
      {isCameraOn ? (
        children
      ) : (
        <div className="bg-cst-gray-800 rounded-sm flex-1 h-full flex justify-center items-center">
          <UserAvatar size="xl" userID={userID} />
        </div>
      )}
      <span className="absolute text-sm bg-cst-gray-750 p-2 bottom-0 right-0">
        {displayName}
      </span>
    </li>
  );
}
