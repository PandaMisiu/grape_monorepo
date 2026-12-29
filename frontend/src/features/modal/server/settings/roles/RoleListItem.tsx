import IconBtn from "@components/buttons/IconBtn";
import { useEffect, useState } from "react";
import RoleEditForm from "./RoleEditForm";

type PropTypes = {
  roleID: string;
  serverID: string;
  roleName: string;
  position: number;
  permissions: string[];
  draggable: boolean;
  index: number;
  dragRole: React.MutableRefObject<number>;
  draggedOverRole: React.MutableRefObject<number>;
  handleSort: () => void;
  userMaxPosition: number;
};

export default function RoleListItem({
  roleID,
  serverID,
  roleName,
  position,
  permissions,
  draggable,
  index,
  dragRole,
  draggedOverRole,
  handleSort,
  userMaxPosition,
}: PropTypes) {
  function closeEditor() {
    setIsEditorOpen(false);
  }
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [isAbleToInteract, setIsAbleToInteract] = useState(
    userMaxPosition < position
  );

  useEffect(() => {
    if (!userMaxPosition || !position) return;

    setIsAbleToInteract(userMaxPosition <= position);
  }, [position, userMaxPosition]);

  if (!isAbleToInteract) {
    return (
      <div className="w-full pl-3 p-2 rounded-sm bg-cst-gray-600 font-nunito flex justify-between cursor-not-allowed">
        <span>{roleName}</span>
      </div>
    );
  }

  return (
    <>
      {isEditorOpen && (
        <RoleEditForm
          closeEditor={closeEditor}
          serverID={serverID}
          roleID={roleID}
          currentRoleName={roleName}
          permissions={permissions}
        />
      )}

      <div
        className={`w-full pl-3 p-2 rounded-sm bg-cst-gray-800 font-nunito flex justify-between ${
          draggable && "hover:bg-cst-gray-600 cursor-pointer"
        }`}
        draggable={draggable && isAbleToInteract}
        onDragStart={() => (dragRole.current = index)}
        onDragEnter={() => (draggedOverRole.current = index)}
        onDragEnd={handleSort}
        onDragOver={(e) => e.preventDefault()}
      >
        <span>{roleName}</span>
        {draggable && isAbleToInteract ? (
          <IconBtn
            icon="drag_handle"
            onClick={() => setIsEditorOpen(true)}
            className="text-font-muted hover:text-font-primary"
          />
        ) : (
          <IconBtn
            icon="edit"
            onClick={() => setIsEditorOpen(true)}
            className="text-font-muted hover:text-font-primary"
          />
        )}
      </div>
    </>
  );
}
