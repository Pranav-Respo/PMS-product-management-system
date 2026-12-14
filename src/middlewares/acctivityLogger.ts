import { Request, Response, NextFunction } from "express";
import { getMongoDB } from "../config/mongodb";

export const activityLogger = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  res.on("finish", async () => {
    try {
      if (!req.account) {
        return;
      }

      const db = getMongoDB();

      await db.collection("activity_logs").insertOne({
        accountId: req.account.accountId,
        accountType: req.account.accountType,
        method: req.method,
        route: req.originalUrl,
        statusCode: res.statusCode,
        outcome: res.statusCode < 400 ? "SUCCESS" : "FAILURE",
        timestamp: new Date(),
      });
    } catch (error) {
      console.error("Failed to save activity log:", error);
    }
  });

  next();
};