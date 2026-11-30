import { createElement, lazy, Suspense, type ComponentType } from "react";
import type { ModalType } from "../../../types";
import { useReduxState } from "../../../hooks";

const modalMap: Record<ModalType, ComponentType> = {
  logoutModal: lazy(() => import("./LogoutModal/LogoutModal.styled")),
  needHelpModal: lazy(() => import("./NeedHelpModal/NeedHelpModal.styled")),
  editUserModal: lazy(() => import("./EditUserModal/EditUserModal.styled")),
  burgerMenuModal: lazy(
    () => import("./BurgerMenuModal/BurgerMenuModal.styled"),
  ),
  filtersModal: lazy(() => import("./FiltersModal/FiltersModal.styled")),
  // Board
  addBoardModal: lazy(() => import("./AddBoardModal/AddBoardModal.styled")),
  editBoardModal: lazy(() => import("./EditBoardModal/EditBoardModal.styled")),
  deleteBoardModal: lazy(
    () => import("./DeleteBoardModal/DeleteBoardModal.styled"),
  ),
  // Column
  addColumnModal: lazy(() => import("./AddColumnModal/AddColumnModal.styled")),
  editColumnModal: lazy(
    () => import("./EditColumnModal/EditColumnModal.styled"),
  ),
  deleteColumnModal: lazy(
    () => import("./DeleteColumnModal/DeleteColumnModal.styled"),
  ),
  // Card
  addCardModal: lazy(() => import("./AddCardModal/AddCardModal.styled")),
  editCardModal: lazy(() => import("./EditCardModal/EditCardModal.styled")),
  deleteCardModal: lazy(
    () => import("./DeleteCardModal/DeleteCardModal.styled"),
  ),
};

const GlobalModal = () => {
  const activeModal = useReduxState("selectActiveModal");
  if (!activeModal) return null;

  return (
    <Suspense fallback={null}>{createElement(modalMap[activeModal])}</Suspense>
  );
};

export default GlobalModal;
