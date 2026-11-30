import { Suspense } from "react";
import { BrowserRouter, Routes } from "react-router-dom";
import { RestrictedRoutes, ProtectedRoutes, NotFoundRoute } from "./routes";
import { GlobalUI } from "./components";

const App = () => {
  return (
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
  );
};
export default App;
