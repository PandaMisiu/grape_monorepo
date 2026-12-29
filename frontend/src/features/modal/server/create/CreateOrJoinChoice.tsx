import ModalTitle from "@features/modal/general/ModalTitle";
import { modalActions } from "@store/store";
import { useDispatch } from "react-redux";

export default function CreateOrJoinChoice() {
  const dispatch = useDispatch();

  function openCreationModal() {
    dispatch(modalActions.openModal({ modalType: "createServer" }));
  }

  function openJoinModal() {
    dispatch(modalActions.openModal({ modalType: "joinServer" }));
  }

  return (
    <>
      <ModalTitle name={"Create or Join"} />
      <div className="p-3 flex justify-center items-center min-w-[400px] gap-x-2 max-sm:min-w-[300px]">
        <div className="flex-1 aspect-square flex">
          <button
            onClick={openCreationModal}
            className="w-full h-full bg-cst-green-600 rounded-md font-nunito font-bold text-font-secondary shadow-md transition-all duration-200 ease-in-out hover:bg-cst-green-700 hover:shadow-lg active:scale-95 hover:text-font-primary"
          >
            Create Server
          </button>
        </div>
        <div className="flex-1 aspect-square flex">
          <button
            onClick={openJoinModal}
            className="w-full h-full bg-cst-green-600 rounded-md font-nunito font-bold text-font-primary shadow-md transition-all duration-200 ease-in-out hover:bg-cst-green-700 hover:shadow-lg active:scale-95 hover:text-font-primary"
          >
            Join Server
          </button>
        </div>
      </div>
    </>
  );
}
