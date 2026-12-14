
import type { RequestHandler } from "express";
import logger from "../utils/logging/logger";

export const requestLogger: RequestHandler = (req, res, next) => {
  const startTime = Date.now();

  res.on("finish", () => {
    const duration = Date.now() - startTime;

    logger.http("HTTP request completed", {
      method: req.method,
      endpoint: req.originalUrl,
      statusCode: res.statusCode,
      duration,
      timestamp: new Date(),
    });
  });

  next();
};
