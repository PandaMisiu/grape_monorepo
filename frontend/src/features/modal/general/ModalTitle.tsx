import { modalActions } from "@store/store";
import { useDispatch } from "react-redux";

type PropTypes = {
  name?: string;
  verbal?: boolean;
  closeFunction?: () => void;
};

export default function ModalTitle({ name, verbal, closeFunction }: PropTypes) {
  const dispatch = useDispatch();

  return (
    <div className="flex justify-between pl-4 pr-4 pt-4 font-nunito">
      <span className="text-font-muted text-lg select-none">{name}</span>
      <div className="flex flex-col text-font-muted cursor-pointer transition-all hover:text-font-secondary active:text-font-primary items-center">
        <span
          onClick={
            closeFunction
              ? closeFunction
              : () => dispatch(modalActions.closeModal())
          }
          className=" material-symbols-outlined"
        >
          close
        </span>
        <span className="text-sm font-bold">{verbal ? "ESC" : ""}</span>
      </div>
    </div>
  );
}
