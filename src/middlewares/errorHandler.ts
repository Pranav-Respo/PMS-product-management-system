//so basically this is the golabl error handling middleware for express is
//what it will do:
// - Receive errors forwarded by catchAsync.
// - Identify operational versus unexpected errors.
// - Send a consistent JSON error response.

import type { ErrorRequestHandler } from "express";
import logger from "../utils/logging/logger";
// ErrorRequestHandler is a typescript type by express for errorhandling middleware

export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  console.log('here5er');
  const statusCode = err.statusCode || 500;
  const message = err.message || "something went wrong";
  const logData = {
    method: req.method,
    endpoint: req.originalUrl,
    statusCode,
    message,
    stack: err.stack,
    account: req.account,
  };
  if (err.isOperational) {
    logger.warn("Operational Error", logData);
    res.status(statusCode).json({
      status: err.status || "error",
      message,
    });
  } else {
    logger.error("Unexpected application errror", logData);
    res.status(500).json({
      status: err.status || "error",
      message: "Something went wrong",
    });
  }
};
