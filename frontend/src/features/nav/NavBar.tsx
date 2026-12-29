import NavBarFallback from "@components/fallbacks/NavBarFallback";
import { RootState } from "@store/store";
import NavBox from "./NavBox";
import NavBtn from "./NavBtn";
import { useSelector } from "react-redux";
import { useEffect, useRef, useState } from "react";
import { reorderUserServers } from "@services/userService";
import { ServerOrder } from "@custom-types/types";
import { useParams } from "react-router-dom";

type PropTypes = {
  areServersFetched: boolean;
};

export default function NavBar({ areServersFetched }: PropTypes) {
  const servers = useSelector((state: RootState) => state.server);
  const { serverID: serverIDURL } = useParams();

  const [currentBoxID, setCurrentBoxID] = useState("");

  const serverEntries = Object.entries(servers);
  const [draggableServers, setDraggableServers] = useState(serverEntries);

  const dragItem = useRef<number>(0);
  const draggedOverItem = useRef<number>(0);

  function handleSort() {
    const serversClone = [...draggableServers];
    const draggedItem = serversClone[dragItem.current];

    serversClone.splice(dragItem.current, 1);
    serversClone.splice(draggedOverItem.current, 0, draggedItem);

    setDraggableServers(serversClone);

    const newOrder: ServerOrder[] = serversClone.map(([serverID], index) => ({
      serverID,
      position: index,
    }));

    if (newOrder.length === 0) return;
    reorderUserServers(newOrder);
  }

  useEffect(() => {
    setDraggableServers(Object.entries(servers));
  }, [servers]);

  if (!areServersFetched) {
    return <NavBarFallback />;
  }
  return (
    <nav className="min-w-12 h-full bg-cst-gray-750 text-font-primary font-[prompt] p-1.5 pr-2 items-center overflow-y-auto overflow-x-hidden">
      <div className="w-full flex flex-col justify-between gap-y-2.5">
        <div className="flex gap-y-1.5 flex-col">
          <NavBox
            serverID={"HOME"}
            type="primary"
            path="/channels/me"
            draggable={false}
            setCurrentBoxID={() => setCurrentBoxID("HOME")}
            isActive={!serverIDURL}
          >
            <span className="material-symbols-outlined text-4xl">home</span>
          </NavBox>
          <NavBtn>
            <span className="material-symbols-outlined text-4xl">add</span>
          </NavBtn>
          {draggableServers.slice().map(([serverID], index) => (
            <NavBox
              key={serverID}
              serverID={serverID}
              type="server"
              path={`/channels/${serverID}`}
              draggable={true}
              index={index}
              dragItem={dragItem}
              draggedOverItem={draggedOverItem}
              handleSort={handleSort}
              setCurrentBoxID={() => setCurrentBoxID(serverID)}
              isActive={serverIDURL === serverID}
            />
          ))}
        </div>
      </div>
    </nav>
  );
}
