import * as Sentry from "@sentry/node";
import { IN_DEVELOPMENT } from "../config/envConfig.js";

export function reportError(error: unknown, label: string) {
  if (IN_DEVELOPMENT) {
    console.error(label);
    console.error(error);
  } else Sentry.captureException(error, { extra: { label } });
}
