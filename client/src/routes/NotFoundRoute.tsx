import { lazy } from "react";
import { Route } from "react-router-dom";

const NotFoundPage = lazy(
  () => import("../pages/NotFoundPage/NotFoundPage.styled"),
);

const NotFoundRoute = <Route path="*" element={<NotFoundPage />} />;

export default NotFoundRoute;
