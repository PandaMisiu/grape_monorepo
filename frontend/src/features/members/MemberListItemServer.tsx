import UserAvatar from "@components/general/UserAvatar";
import ContextMenu from "@features/context-menu/ContextMenu";
import UserInfoServerPopup from "@features/server/UserInfoServerPopup";
import { RootState } from "@store/store";
import { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import ContextMenuServerOptions from "./ContextMenuServerOptions";
import { useParams } from "react-router-dom";

type PropTypes = {
  userID: string;
  openUserID: string | null;
  setOpenUserID: (id: string | null) => void;
};

export default function MemberListItemServer({
  userID,
  openUserID,
  setOpenUserID,
}: PropTypes) {
  const { serverID } = useParams();
  const { users } = useSelector((state: RootState) => state.userRegistry);
  const { userID: myUserID } = useSelector((state: RootState) => state.auth);
  const { members } = useSelector(
    (state: RootState) => state.server[serverID!]
  );
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);

  const isDropdownOpen = openUserID === userID;
  const dropdownRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLLIElement>(null);
  const member = members?.find((m) => m.userID === userID);

  const handleOpenMenu = (e: React.MouseEvent) => {
    e.stopPropagation();

    if (isDropdownOpen) {
      setOpenUserID(null);
      return;
    }

    setPos(null);
    setOpenUserID(userID);
  };

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node) &&
        !buttonRef.current?.contains(e.target as Node)
      ) {
        setOpenUserID(null);
      }
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpenUserID(null);
      }
    }

    if (isDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isDropdownOpen, setOpenUserID]);

  return (
    <>
      {isDropdownOpen && (
        <div className="fixed inset-0 bg-transparent flex justify-center items-center backdrop-brightness-50 z-100 backdrop-blur-sm">
          <UserInfoServerPopup ref={dropdownRef} userID={userID} />
        </div>
      )}
      <ContextMenu
        menu={
          <ContextMenuServerOptions
            serverID={serverID!}
            userID={userID}
            setOpenUserID={setOpenUserID}
            setPos={setPos}
          />
        }
        pos={pos}
        setPos={(newPos) => {
          if (newPos) setOpenUserID(null);
          setPos(newPos);
        }}
      >
        <li
          ref={buttonRef}
          className="w-full min-h-13 flex items-center p-2 gap-x-2 font-nunito hover:bg-cst-gray-600 rounded-md cursor-pointer relative transition"
          onClick={handleOpenMenu}
        >
          <UserAvatar size="small" userID={member?.userID} />
          <div className="flex gap-x-2 items-center">
            {myUserID === userID && (
              <span className="italic text-xs font-bold text-cst-green-500">
                YOU
              </span>
            )}
            <span className="truncate">
              {member && member.serverUsername
                ? member.serverUsername
                : users[userID]?.displayUsername || "Unknown user"}
            </span>
          </div>
        </li>
      </ContextMenu>
    </>
  );
}
