import axios from "axios";
import { sha256 } from "../utils/crypto.util";

const ANOTHER_SERVER_URL = process.env.ANOTHER_SERVER_API || "https://your-api.com/endpoint";

export async function sendBatch(batch: any[], client: any): Promise<any[]> {
  const signature = sha256(batch, client.clientSecret);

  try {
    const { data } = await axios.post(
      ANOTHER_SERVER_URL,
      { records: batch },
      {
        headers: {
          "Content-Type": "application/json",
          "x-client-id": client.CustId || client.clientId,
          "x-client-key": client.ClientApiKey,
          "x-signature": signature
        },
        timeout: 30000 // 30 second timeout
      }
    );

    // Return the response data (array of results)
    return Array.isArray(data) ? data : [data];

  } catch (error: any) {
    // Re-throw with meaningful message
    throw new Error(
      error.response?.data?.message || 
      error.message || 
      "Failed to send batch to server"
    );
  }
}