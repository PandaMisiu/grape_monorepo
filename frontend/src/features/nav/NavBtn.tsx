import { modalActions } from "@store/store";
import { useDispatch } from "react-redux";

type PropTypes = {
  children: React.ReactNode;
};

export default function NavBtn({ children }: PropTypes) {
  const dispatch = useDispatch();

  function handleOpenModal() {
    dispatch(modalActions.openModal({ modalType: "createOrJoinServer" }));
  }

  return (
    <button
      onClick={handleOpenModal}
      className="w-[48px] aspect-square bg-cst-gray-600 rounded-lg flex items-center justify-center cursor-pointer text-cst-gray-400 hover:text-font-primary transition-all hover:rounded-xl"
    >
      {children}
    </button>
  );
}
