import * as Sentry from "@sentry/node";
import { IN_DEVELOPMENT } from "./config/envConfig.js";

if (!IN_DEVELOPMENT) {
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    dataCollection: { userInfo: false, httpBodies: [] },
    integrations: [Sentry.expressIntegration({ shouldHandleError: false })],
  });
}
