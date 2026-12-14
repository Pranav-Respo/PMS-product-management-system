import "dotenv/config";
import app from "./app";
import prisma from "./config/database";
import { connectMongoDB } from "./config/mongodb";
import logger from "./utils/logging/logger";

const PORT = 8000;

const startServer = async () => {
  try {
    await prisma.$connect();
    console.log("PostgreSQL connected successfully");

    await connectMongoDB();

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();
