
import { MongoClient, Db } from "mongodb";

const MONGODB_URL = process.env.MONGODB_URL;

if (!MONGODB_URL) {
  throw new Error("MONGODB_URL is not defined");
}

const client = new MongoClient(MONGODB_URL);

let db: Db | null = null;
let connectionPromise: Promise<MongoClient> | null = null;

export const connectMongoDB = async (): Promise<void> => {
  if (!connectionPromise) {
    connectionPromise = client
      .connect()
      .then((connectedClient) => {
        db = connectedClient.db("pms_logs");

        console.log("MongoDB connected successfully");

        return connectedClient;
      })
      .catch((error) => {
        connectionPromise = null;
        console.error("MongoDB connection failed:", error);
        throw error;
      });
  }

  await connectionPromise;
};

export const getMongoClient = async (): Promise<MongoClient> => {
  await connectMongoDB();
  return client;
};

export const getMongoDB = (): Db => {
  if (!db) {
    throw new Error("MongoDB is not connected");
  }

  return db;
};
