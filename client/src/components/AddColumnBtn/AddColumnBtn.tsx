import { useModal } from "../../hooks";

type Props = {
  className?: string;
};

const AddColumnBtn = ({ className }: Props) => {
  const { openModal, preloadModal } = useModal();

  return (
    <button
      type="button"
      className={className}
      onClick={() => openModal("addColumnModal")}
      {...preloadModal("addColumnModal")}
    >
      Add a column
    </button>
  );
};

export default AddColumnBtn;
