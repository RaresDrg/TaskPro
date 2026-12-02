import { lazy, type ComponentType, type LazyExoticComponent } from "react";
import type { ModalType } from "../../../types";

type Loader = () => Promise<{ default: ComponentType }>;

const modalLoaders: Record<ModalType, Loader> = {
  addBoardModal: () => import("./AddBoardModal/AddBoardModal.styled"),
  addCardModal: () => import("./AddCardModal/AddCardModal.styled"),
  addColumnModal: () => import("./AddColumnModal/AddColumnModal.styled"),
  burgerMenuModal: () => import("./BurgerMenuModal/BurgerMenuModal.styled"),
  deleteBoardModal: () => import("./DeleteBoardModal/DeleteBoardModal.styled"),
  deleteCardModal: () => import("./DeleteCardModal/DeleteCardModal.styled"),
  deleteColumnModal: () =>
    import("./DeleteColumnModal/DeleteColumnModal.styled"),
  editBoardModal: () => import("./EditBoardModal/EditBoardModal.styled"),
  editCardModal: () => import("./EditCardModal/EditCardModal.styled"),
  editColumnModal: () => import("./EditColumnModal/EditColumnModal.styled"),
  editUserModal: () => import("./EditUserModal/EditUserModal.styled"),
  filtersModal: () => import("./FiltersModal/FiltersModal.styled"),
  logoutModal: () => import("./LogoutModal/LogoutModal.styled"),
  needHelpModal: () => import("./NeedHelpModal/NeedHelpModal.styled"),
};

export const lazyModals = (Object.keys(modalLoaders) as ModalType[]).reduce(
  (acc, modalName) => ({ ...acc, [modalName]: lazy(modalLoaders[modalName]) }),
  {} as Record<ModalType, LazyExoticComponent<ComponentType>>,
);

export const loadedModals: Partial<Record<ModalType, ComponentType>> = {};

export function preloadModal(name: ModalType) {
  const preload = async () => {
    if (loadedModals[name]) return;
    try {
      loadedModals[name] = (await modalLoaders[name]()).default;
    } catch {
      // Preloading is optional: if it fails, lazy retries on open.
    }
  };
  return { onMouseEnter: preload, onFocus: preload, onTouchStart: preload };
}
