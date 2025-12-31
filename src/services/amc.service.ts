import axios from "axios";

export async function validateAMC(clientId: string, clientSecret: string, serialKey: string) {
  const { data } = await axios.post(process.env.MY_SERVER_API!, {
    clientId,
    clientSecret,
    serialKey
  });

  if (data.amcStatus !== "ACTIVE") {
    await axios.post(process.env.MY_SERVER_NOTIFY_API!, {
      clientId,
      reason: "AMC_EXPIRED_OR_DEMO"
    });

    return { allowed: false };
  }

  return { allowed: true, client: data };
}
