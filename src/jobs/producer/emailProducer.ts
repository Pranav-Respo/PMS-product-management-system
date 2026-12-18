
import emailQueue from "../queues/emailQueue";

type TOrderEmailData = {
  to: string;
  subject: string;
  text: string;
};

 const addOrderPlacedEmailJob = async (
  emailData: TOrderEmailData,
) => {
  const job = await emailQueue.add(
    "ORDER_PLACED",
    emailData,
    {
      attempts: 3,
      backoff: {
        type: "exponential",
        delay: 1000,
      },
      removeOnComplete: true,
      removeOnFail: false,
    },
  );

  console.log("Email job added successfully:", job.id);

  return job;
};

export default addOrderPlacedEmailJob;