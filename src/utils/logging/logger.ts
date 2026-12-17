import winston from "winston";
import "winston-mongodb";
import { getMongoClient } from "../../config/mongodb";

const onlyErrorsAndWarnings = winston.format((info) => {
  return info.level === "error" || info.level === "warn" ? info : false;
});

const onlyHttpRequests = winston.format((info) => {
  return info.level === "http" ? info : false;
});

const logger = winston.createLogger({
  level: "info",

  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json(),
  ),

  transports: [
    new winston.transports.Console(),

    new winston.transports.MongoDB({
      db: getMongoClient(),
      collection: "error_logs",
      level: "warn",
      format: onlyErrorsAndWarnings(),
      leaveConnectionOpen: true,
    }),
    new winston.transports.MongoDB({
      db: getMongoClient(),
      collection: "request_logs",
      level: "http",
      format: onlyHttpRequests(),
      leaveConnectionOpen: true,
    }),
  ],
});
logger.on("error", (error) => {
  console.error("Winston logger error:", error);
});

logger.transports.forEach((transport) => {
  transport.on("error", (error) => {
    console.error("Transport error:", error);
  });
});

export default logger;
