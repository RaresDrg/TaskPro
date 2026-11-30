import { lazy } from "react";
import { Route, Navigate, Outlet } from "react-router-dom";
import { useReduxState } from "../hooks";

const HomePage = lazy(() => import("../pages/HomePage/HomePage.styled"));
const RegisterPage = lazy(
  () => import("../pages/RegisterPage/RegisterPage.styled"),
);
const LoginPage = lazy(() => import("../pages/LoginPage/LoginPage.styled"));
const ResetPasswordPage = lazy(
  () => import("../pages/ResetPasswordPage/ResetPasswordPage.styled"),
);

const RestrictedRoutesGuard = () => {
  const isLoggedIn = useReduxState("selectIsLoggedIn");
  return isLoggedIn ? <Navigate to="/dashboard" replace /> : <Outlet />;
};

const RestrictedRoutes = (
  <Route element={<RestrictedRoutesGuard />}>
    <Route path="/" element={<HomePage />} />
    <Route path="/register" element={<RegisterPage />} />
    <Route path="/login" element={<LoginPage />} />
    <Route path="/reset-password" element={<ResetPasswordPage />} />
  </Route>
);

export default RestrictedRoutes;
