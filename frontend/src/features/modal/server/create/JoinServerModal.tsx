import ModalTitle from "../../general/ModalTitle";
import JoinServerModalContent from "./JoinServerModalContent";

export default function JoinServerModal() {
  return (
    <>
      <ModalTitle name={"Joining server"} />
      <div className="p-3 flex flex-col justify-center items-center">
        <JoinServerModalContent />
      </div>
    </>
  );
}
