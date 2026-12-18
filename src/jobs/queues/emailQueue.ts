//this line imports the inbuilt queue from bullmq package
import { Queue } from "bullmq";
//this is the wrapper we created in the file in config folder
import bullmqRedisConnection from "../../config/bullMQRedis";

//this is a fucniton to create a new queu and we name it emailQueue and then we gave it our conneciton
const emailQueue = new Queue("email-queue", {
  connection: bullmqRedisConnection,
});

//basically exported it for the upcoming use
export default emailQueue;