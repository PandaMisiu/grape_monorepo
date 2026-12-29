import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import ServerPreview from "./ServerPreview";
import ContextMenu from "@features/context-menu/ContextMenu";
import { useSelector } from "react-redux";
import { RootState } from "@store/store";
import NavBoxContextMenu from "./NavBoxContextMenu";

type PropTypes = {
  serverID: string;
  type: string;
  path: string;
  children?: React.ReactNode;
  draggable: boolean;
  index?: number;
  dragItem?: React.MutableRefObject<number>;
  draggedOverItem?: React.MutableRefObject<number>;
  handleSort?: () => void;
  setCurrentBoxID: () => void;
  isActive: boolean;
};

export default function NavBox({
  serverID,
  type,
  path,
  children,
  draggable,
  index,
  dragItem,
  draggedOverItem,
  handleSort,
  setCurrentBoxID,
  isActive,
}: PropTypes) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>) => {
    if (dragItem && typeof index === "number") {
      dragItem.current = index;
    }

    if (ref.current) {
      e.dataTransfer.setDragImage(ref.current, 24, 24);
    }
  };

  const { ownerID } = useSelector(
    (state: RootState) => state.server[serverID] ?? { ownerID: "" }
  );
  const { userID } = useSelector((state: RootState) => state.auth);
  const isOwner = userID === ownerID;

  return (
    <div
      className="flex relative"
      onContextMenu={(e) => {
        e.preventDefault();
        setPos({ x: e.pageX, y: e.pageY });
      }}
    >
      {pos && !isOwner && (
        <ContextMenu
          pos={pos}
          setPos={setPos}
          menu={<NavBoxContextMenu setPos={setPos} serverID={serverID} />}
        >
          {null}
        </ContextMenu>
      )}
      <div
        className={`absolute bg-cst-gray-100 -left-3 right-13 top-1 bottom-1 rounded-sm transition ${
          isActive ? "opacity-80" : "opacity-0"
        }`}
      ></div>
      <Link to={path}>
        <div
          onClick={() => setCurrentBoxID()}
          ref={ref}
          className={`h-[48px] aspect-square text-cst-gray-400 transition-all hover:rounded-xl ${
            type === "primary"
              ? "bg-cst-gray-600 hover:text-font-primary"
              : "bg-cst-gray-400"
          } rounded-lg flex items-center justify-center overflow-hidden ${
            isActive && "rounded-xl text-font-primary"
          }`}
          draggable={draggable}
          onDragStart={handleDragStart}
          onDragEnter={() => {
            if (draggedOverItem && typeof index === "number") {
              draggedOverItem.current = index;
            }
          }}
          onDragEnd={() => {
            if (handleSort) handleSort();
          }}
          onDragOver={(e) => e.preventDefault()}
        >
          {serverID && serverID !== "HOME" ? (
            <ServerPreview serverID={serverID} />
          ) : (
            children
          )}
        </div>
      </Link>
    </div>
  );
}
