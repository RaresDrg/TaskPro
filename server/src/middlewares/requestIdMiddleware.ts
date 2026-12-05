import type { RequestHandler } from "express";
import { randomUUID } from "node:crypto";
import * as Sentry from "@sentry/node";

const requestIdMiddleware: RequestHandler = (req, _res, next) => {
  req.id = randomUUID();
  Sentry.getIsolationScope().setTag("request_id", req.id);
  next();
};

export default requestIdMiddleware;
