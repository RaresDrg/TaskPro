import { Icon } from "../common";
import { useModal } from "../../hooks";

type Props = {
  className?: string;
};

const BurgerMenuBtn = ({ className }: Props) => {
  const { openModal, preloadModal } = useModal();

  return (
    <button
      className={className}
      type="button"
      onClick={() => openModal("burgerMenuModal")}
      {...preloadModal("burgerMenuModal")}
      title="Open sidebar menu"
      aria-label="Open sidebar menu"
    >
      <Icon name="icon-burgerMenu" />
    </button>
  );
};

export default BurgerMenuBtn;
