import express from "express";
import helmet from "helmet";
import rootRouter from "./routes/rootRouter.js";
import {
  bodyProcessingMiddleware,
  cookieParserMiddleware,
  corsMiddleware,
  disableCacheMiddleware,
  errorMiddleware,
  loggerMiddleware,
  missingRouteMiddleware,
  rateLimitMiddleware,
  requestIdMiddleware,
} from "./middlewares/index.js";

const app = express();

app.use(corsMiddleware);
app.use(requestIdMiddleware);
app.use(loggerMiddleware);
app.use(helmet());
app.use(disableCacheMiddleware);
app.use(rateLimitMiddleware);
app.use(bodyProcessingMiddleware);
app.use(cookieParserMiddleware);
app.use(rootRouter);

app.get("/api/sentry-test", () => {
  throw new Error("Sentry test server");
});

app.use(missingRouteMiddleware);
app.use(errorMiddleware);

export default app;
