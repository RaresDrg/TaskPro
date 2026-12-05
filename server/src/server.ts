import * as Sentry from "@sentry/node";
import { reportError } from "./utils/index.js";
import mongoose from "mongoose";
import app from "./app.js";
import { envVariables } from "./config/index.js";

(async () => {
  try {
    await mongoose.connect(envVariables.DB_URI);
    console.log("✅ [MongoDB] Connected successfully");

    app.listen(envVariables.PORT, () =>
      console.log(`✅ [Server] Listening on port: ${envVariables.PORT}`),
    );
  } catch (error) {
    reportError(error, "❌ [Startup] Failed to initialize");
    await Sentry.flush(2000);
    process.exit(1);
  }
})();
