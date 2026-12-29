import ModalTitle from "../../general/ModalTitle";
import CreateServerModalContent from "./CreateServerModalContent";

export default function CreateServerModal() {
  return (
    <>
      <ModalTitle name={"Server creation"} />
      <div className="p-3 flex flex-col justify-center items-center">
        <CreateServerModalContent />
      </div>
    </>
  );
}
