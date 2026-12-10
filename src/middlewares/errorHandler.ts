//so basically this is the golabl error handling middleware for express is
//what it will do:
// - Receive errors forwarded by catchAsync.
// - Identify operational versus unexpected errors.
// - Send a consistent JSON error response.

import type { ErrorRequestHandler } from "express";
// ErrorRequestHandler is a typescript type by express for errorhandling middleware

export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || "something went wrong";
  if (err.isOperational) {
    res.status(statusCode).json({
      status: err.status,
      message: err.message,
    });
  } else {
    res.status(statusCode).json({
      status: err.status || "error",
      message: "Something went wrong",
    });
  }
};
