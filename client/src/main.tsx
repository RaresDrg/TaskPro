import "./instrument";
import * as Sentry from "@sentry/react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import { store, persistor } from "./redux/store";
import { MediaQueriesProvider, AppThemeProvider } from "./contexts";
import App from "./App";
import "./index.css";

const root = createRoot(document.getElementById("root")!, {
  onUncaughtError: Sentry.reactErrorHandler(),
  onCaughtError: Sentry.reactErrorHandler(),
  onRecoverableError: Sentry.reactErrorHandler(),
});

root.render(
  <Provider store={store}>
    <PersistGate loading={null} persistor={persistor}>
      <MediaQueriesProvider>
        <AppThemeProvider>
          <App />
        </AppThemeProvider>
      </MediaQueriesProvider>
    </PersistGate>
  </Provider>,
);
