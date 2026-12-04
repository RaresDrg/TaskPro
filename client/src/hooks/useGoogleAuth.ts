import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import useAppDispatch from "./useAppDispatch";
import { setAuthenticatedUser } from "../redux/auth/actions";
import { authService } from "../services";
import { notify, handleRequestFlow } from "../utils";

const useGoogleAuth = () => {
  const dispatch = useAppDispatch();
  const [searchParams, setSearchParams] = useSearchParams();

  const googleAuthError = searchParams.get("googleAuthFailed");
  const validationToken = searchParams.get("googleAuthSuccess");

  function removeParam(name: "googleAuthFailed" | "googleAuthSuccess") {
    setSearchParams(
      (prev) => {
        prev.delete(name);
        return prev;
      },
      { replace: true },
    );
  }

  function notifyFailedAuth(reason?: string) {
    notify.error(
      reason === "too-many-requests"
        ? "Too many Google sign-in attempts. Please try again later."
        : "Google authentication failed. Please try again.",
    );
  }

  useEffect(() => {
    if (googleAuthError) {
      notifyFailedAuth(googleAuthError);
      removeParam("googleAuthFailed");
    } else if (validationToken) {
      handleRequestFlow({
        request: () => authService.googleAuth({ validationToken }),
        delay: 2500,
        loadingType: "screen",
        onSuccess: (res) => {
          dispatch(setAuthenticatedUser(res.data));
          notify.success(`Welcome, ${res.data.name} !`);
        },
        onError: () => notifyFailedAuth(),
        onFinally: () => removeParam("googleAuthSuccess"),
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the effect must re-run only when the Google auth URL params change
  }, [googleAuthError, validationToken]);
};

export default useGoogleAuth;
