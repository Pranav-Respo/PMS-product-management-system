import { createClient } from "redis";
import { createNodeRedisClient } from "bullmq";

//this creates a normal noderedis client for us
const rawClient = createClient({
  url: process.env.REDIS_URL || "redis://localhost:6379",
});

//error handling
rawClient.on("error", (error) => {
  console.error("BullMQ Redis connection error:", error);
});
//this code is actually a wrapper that basically wraps our redis client in a node-redis adaptre rhtat BullMQ understands
const bullmqRedisConnection = createNodeRedisClient(rawClient);

export default bullmqRedisConnection;