import PrimaryBtn from "@components/buttons/PrimaryBtn";
import { useEffect, useMemo, useRef, useState } from "react";
import RoleCreatorForm from "./RoleCreatorForm";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@store/store";
import { useParams } from "react-router-dom";
import RoleListItem from "./RoleListItem";
import { RoleReorder } from "@custom-types/types";
import { reorderRoles } from "@services/roleService";

export default function RolesContent() {
  const dispatch = useDispatch();
  const [isCreatorOpen, setIsCreatorOpen] = useState(false);
  const [isReordering, setIsReordering] = useState(false);
  const { serverID } = useParams();
  const { roles, userMaxPosition } = useSelector(
    (state: RootState) =>
      state.server[serverID!] || { roles: [], userMaxPosition: 9999 }
  );

  const sortedRoles = useMemo(
    () => [...roles].sort((a, b) => a.position - b.position),
    [roles]
  );

  const [draggableRoles, setDraggableRoles] = useState(sortedRoles);

  function wereChangesMade() {
    return JSON.stringify(draggableRoles) !== JSON.stringify(sortedRoles);
  }

  function closeCreator() {
    setIsCreatorOpen(false);
  }

  function toggleReorder() {
    setIsReordering((prev) => !prev);
    setDraggableRoles([...sortedRoles]);
  }

  const dragRole = useRef<number>(0);
  const draggedOverRole = useRef<number>(0);

  function handleSort() {
    const rolesClone = [...draggableRoles];
    const draggedItem = rolesClone[dragRole.current];

    rolesClone.splice(dragRole.current, 1);
    rolesClone.splice(draggedOverRole.current, 0, draggedItem);

    setDraggableRoles(rolesClone);
  }

  async function handleReorder() {
    const newOrder: RoleReorder[] = [];
    draggableRoles.forEach((role, index) => {
      newOrder.push({ roleID: role.roleID, position: index });
    });

    await reorderRoles(serverID!, newOrder, dispatch);
    toggleReorder();
  }

  useEffect(() => {
    if (!isReordering) {
      setDraggableRoles([...sortedRoles]);
    }
  }, [roles, isReordering, sortedRoles]);

  return (
    <div className="p-2 flex gap-y-3 flex-col h-full flex-1 font-nunito w-full relative">
      {isCreatorOpen && <RoleCreatorForm closeCreator={closeCreator} />}
      <div className="flex gap-2 max-sm:flex-col">
        <PrimaryBtn
          name={"Create role"}
          className="flex-3 min-w-[140px]"
          onClick={() => setIsCreatorOpen(true)}
        />
        <PrimaryBtn
          name={"Reorder"}
          className="flex-1 min-w-[100px]"
          onClick={toggleReorder}
        />
      </div>
      <div className="flex flex-col gap-y-1 overflow-y-auto flex-1">
        {!isReordering
          ? sortedRoles.map((role, index) => (
              <RoleListItem
                key={role.roleID}
                roleID={role.roleID}
                roleName={role.roleName}
                serverID={role.serverID}
                position={role.position}
                permissions={role.permissions}
                draggable={false}
                index={index}
                dragRole={dragRole}
                draggedOverRole={draggedOverRole}
                handleSort={handleSort}
                userMaxPosition={userMaxPosition}
              />
            ))
          : draggableRoles.map((role, index) => (
              <RoleListItem
                key={role.roleID}
                roleID={role.roleID}
                roleName={role.roleName}
                serverID={role.serverID}
                position={role.position}
                permissions={role.permissions}
                draggable={true}
                index={index}
                dragRole={dragRole}
                draggedOverRole={draggedOverRole}
                handleSort={handleSort}
                userMaxPosition={userMaxPosition}
              />
            ))}
      </div>
      {wereChangesMade() && (
        <div className="sticky max-w-max inset-x-0 mx-auto bottom-2 flex gap-x-2 p-4 bg-cst-gray-725 rounded-sm">
          <PrimaryBtn
            name={"Cancel"}
            className="bg-error-500 min-w-[110px] hover:bg-error-700"
            onClick={toggleReorder}
          />
          <PrimaryBtn
            name={"Confirm"}
            className="min-w-[110px]"
            onClick={async () => await handleReorder()}
          />
        </div>
      )}
    </div>
  );
}
