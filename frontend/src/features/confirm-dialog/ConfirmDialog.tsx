import { useEffect } from "react";
import TextBtn from "@components/buttons/TextBtn";
import { closeConfirm, RootState } from "@store/store";
import { useSelector, useDispatch } from "react-redux";

export const ConfirmDialog = () => {
  const dispatch = useDispatch();
  const { isOpen, message, title } = useSelector(
    (state: RootState) => state.confirm
  );

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        dispatch(closeConfirm(false));
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, dispatch]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/50 z-500 flex items-center justify-center font-nunito"
      onClick={() => dispatch(closeConfirm(false))}
    >
      <div className="bg-cst-gray-700 rounded-sm p-6 w-[90%] max-w-sm shadow-xl">
        <h2 className="text-lg font-semibold text-font-muted mb-4">
          {title || "Are you sure?"}
        </h2>
        <p className="mb-6 text-font-secondary">{message}</p>
        <div className="flex justify-end gap-4">
          <TextBtn
            name={"Cancel"}
            onClick={() => dispatch(closeConfirm(false))}
          />
          <button
            onClick={() => dispatch(closeConfirm(true))}
            className="px-4 py-2 bg-error-500 hover:bg-error-700 transition text-white rounded-sm font-nunito font-semibold cursor-pointer"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
};
