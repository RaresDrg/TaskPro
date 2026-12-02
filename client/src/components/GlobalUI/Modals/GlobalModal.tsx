import { createElement, Suspense } from "react";
import { useReduxState } from "../../../hooks";
import { loadedModals, lazyModals } from "./modalLoaders";

const GlobalModal = () => {
  const activeModal = useReduxState("selectActiveModal");
  if (!activeModal) return null;

  const loadedModal = loadedModals[activeModal];
  if (loadedModal) return createElement(loadedModal);

  return (
    <Suspense fallback={null}>
      {createElement(lazyModals[activeModal])}
    </Suspense>
  );
};

export default GlobalModal;
