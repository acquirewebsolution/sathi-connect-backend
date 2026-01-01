import { sendBatch } from "../services/anotherServer.service";
import { emitStatus } from "../utils/status.util";

const BATCH_LIMIT = 100;
const INTERVAL_MS = 1000;

interface BatchResult {
  batchId: number;
  status: "success" | "failed";
  records: number;
  data?: any[];
  error?: string;
}

interface ProcessingResult {
  statusCode: number;
  Status: string;
  totalRecords: number;
  totalBatches: number;
  successBatches: number;
  failedBatches: number;
  results: any[];
}

/**
 * Process all records in batches and WAIT for completion
 * Returns combined results after all batches finish
 */
export async function processRecordsAndWait(
  records: any[],
  client: any
): Promise<ProcessingResult> {
  
  // Create batches
  const batches: any[][] = [];
  for (let i = 0; i < records.length; i += BATCH_LIMIT) {
    batches.push(records.slice(i, i + BATCH_LIMIT));
  }

  const totalBatches = batches.length;
  const totalRecords = records.length;

  // 🔔 SSE: Batch queue created
  emitStatus(client.ClientVCApiKey, {
    step: "Batch Created",
    totalBatches,
    totalRecords,
    completed: 0,
    success: 0,
    failed: 0
  });

  const allResults: any[] = [];
  const batchResults: BatchResult[] = [];
  let successCount = 0;
  let failedCount = 0;

  // Process each batch sequentially with throttling
  for (let i = 0; i < batches.length; i++) {
    const batchNumber = i + 1;
    const batch = batches[i];

    // 🔔 SSE: Processing batch
    emitStatus(client.ClientVCApiKey, {
      step: "Processing",
      batch: batchNumber,
      total: totalBatches,
      records: batch.length
    });

    try {
      // Send batch to another server
      const result = await sendBatch(batch, client);
      
      // Collect results
      if (Array.isArray(result)) {
        allResults.push(...result);
      } else {
        allResults.push(result);
      }

      successCount++;

      batchResults.push({
        batchId: batchNumber,
        status: "success",
        records: batch.length,
        data: result
      });

      // 🔔 SSE: Batch completed
      emitStatus(client.ClientVCApiKey, {
        step: "Batch Completed",
        batch: batchNumber,
        completed: batchNumber,
        total: totalBatches,
        success: successCount,
        failed: failedCount
      });

    } catch (error: any) {
      failedCount++;

      batchResults.push({
        batchId: batchNumber,
        status: "failed",
        records: batch.length,
        error: error.message || "Unknown error"
      });

      // 🔔 SSE: Batch failed
      emitStatus(client.ClientVCApiKey, {
        step: "Batch Failed",
        batch: batchNumber,
        total: totalBatches,
        success: successCount,
        failed: failedCount,
        error: error.message
      });
    }

    // 🚦 Throttle: Wait before next batch (except for last batch)
    if (i < batches.length - 1) {
      await delay(INTERVAL_MS);
    }
  }

  // 🔔 SSE: Sync completed
  emitStatus(client.ClientVCApiKey, {
    step: "Sync Completed",
    totalBatches,
    totalRecords,
    success: successCount,
    failed: failedCount
  });

  // Return combined results
  return {
    statusCode: failedCount === 0 ? 200 : 207, // 207 = Multi-Status
    Status: failedCount === 0 ? "Success" : "Partial",
    totalRecords,
    totalBatches,
    successBatches: successCount,
    failedBatches: failedCount,
    results: allResults
  };
}

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}