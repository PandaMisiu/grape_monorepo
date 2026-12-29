import React, { useEffect, useRef } from "react";

type ContextMenuProps = {
  children: React.ReactNode;
  menu: React.ReactNode;
  menuWidth?: number;
  menuHeight?: number;
  pos: { x: number; y: number } | null;
  setPos: (pos: { x: number; y: number } | null) => void;
};

export default function ContextMenu({
  children,
  menu,
  menuWidth = 220,
  menuHeight = 120,
  pos,
  setPos,
}: ContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    let x = e.clientX;
    let y = e.clientY;

    const screenW = window.innerWidth;
    const screenH = window.innerHeight;

    if (x + menuWidth > screenW) x = screenW - menuWidth;
    if (y + menuHeight > screenH) y = screenH - menuHeight;

    setPos({ x, y });
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setPos(null);
      }
    };

    if (pos) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [pos, setPos]);

  return (
    <>
      <ul onContextMenu={handleContextMenu} className="inline-block">
        {children}
      </ul>

      {/* MENU */}
      {pos && (
        <div
          ref={menuRef}
          className=" bg-cst-gray-800 rounded-sm p-1"
          style={{
            position: "fixed",
            top: pos.y,
            left: pos.x,
            zIndex: 1000,
          }}
        >
          {menu}
        </div>
      )}
    </>
  );
}
