
import "dotenv/config";
import { Worker } from "bullmq";
import bullmqRedisConnection from "../../config/bullMQRedis";
import { sendEmail } from "../../services/email.service";

// Defines the data required to send an email
type EmailJobData = {
  to: string;
  subject: string;
  text: string;
};

// Create a worker that listens to email-queue
const emailWorker = new Worker<EmailJobData>(
  "email-queue",

  // This function processes each job
  async (job) => {
    console.log(`Processing job: ${job.name}`);
    console.log("to");
    console.log("Job ID:", job.id);
    

    // Handle order confirmation emails
    if (job.name === "ORDER_PLACED") {
      const { to, subject, text } = job.data;
      //this is the serviece we are gonna call to send the email
      const result = await sendEmail(to, subject, text);

      console.log("Order confirmation email sent!");
      console.log("Message ID:", result.messageId);

      return {
        success: true,
        messageId: result.messageId,
        message:"Email successfully sent!"
      };
    }

    throw new Error(`Unknown email job: ${job.name}`);
  },

  {
    connection: bullmqRedisConnection,
  }
);

// Fired when a job completes successfully
emailWorker.on("completed", (job) => {
  console.log(`Job ${job.id} completed successfully`);
});

// Fired when a job fails
emailWorker.on("failed", (job, error) => {
  console.error(`Job ${job?.id} failed:`, error.message);
});

// Handles worker-level errors
emailWorker.on("error", (error) => {
  console.error("Email worker error:", error);
});

console.log("Email worker is running and waiting for jobs...");
