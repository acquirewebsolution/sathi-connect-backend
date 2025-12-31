import axios from "axios";
import { sha256 } from "../utils/crypto.util";
import { emitStatus } from "../utils/status.util";

export async function sendBatch(batch: any[], client: any) {
  const signature = sha256(batch, client.clientSecret);

  const { data } = await axios.post(
    process.env.ANOTHER_SERVER_API!,
    batch,
    {
      headers: {
        "x-client-id": client.clientId,
        "x-signature": signature
      }
    }
  );

  emitStatus(client.clientId, {
    step: "Batch Completed",
    count: batch.length
  });

  return data;
}
