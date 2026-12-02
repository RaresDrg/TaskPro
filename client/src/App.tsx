import { Suspense } from "react";
import { BrowserRouter, Routes } from "react-router-dom";
import { RestrictedRoutes, ProtectedRoutes, NotFoundRoute } from "./routes";
import { GlobalUI, ErrorBoundary } from "./components";

const App = () => {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Suspense fallback={null}>
          <Routes>
            {RestrictedRoutes}
            {ProtectedRoutes}
            {NotFoundRoute}
          </Routes>
        </Suspense>

        <GlobalUI />
      </BrowserRouter>
    </ErrorBoundary>
  );
};
export default App;
