import { sendBatch } from "../services/anotherServer.service";
import { emitStatus } from "../utils/status.util";

/**
 * Native throttled queue
 * Processes 100 records per second
 */

const BATCH_LIMIT = 100;
const INTERVAL_MS = 1000;

export async function processRecords(records: any[], client: any) {
  const batches: any[][] = [];

  for (let i = 0; i < records.length; i += BATCH_LIMIT) {
    batches.push(records.slice(i, i + BATCH_LIMIT));
  }

  emitStatus(client.clientId, {
    step: "Batch Created",
    totalBatches: batches.length
  });

  const responses: any[] = [];
  let completed = 0;

  for (let i = 0; i < batches.length; i++) {
    await delay(INTERVAL_MS); // 🚦 throttle

    emitStatus(client.clientId, {
      step: "Processing",
      batch: i + 1,
      total: batches.length
    });

    try {
      const result = await sendBatch(batches[i], client);
      responses.push(...result);
      completed++;

      emitStatus(client.clientId, {
        step: "Batch Completed",
        completed,
        total: batches.length
      });

    } catch (err) {
      emitStatus(client.clientId, {
        step: "Batch Failed",
        batch: i + 1
      });
    }
  }

  emitStatus(client.clientId, {
    step: "Sync Completed",
    success: completed,
    failed: batches.length - completed
  });

  return responses;
}

function delay(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
