import { Response } from "express";
import { emitStatus } from "../utils/status.util";
import { processRecordsAndWait } from "../queues/throttle.queue";

export async function ppiController(req: any, res: Response) {
  const raw = req.query._dataToJson;

  // Validate input
  if (!raw || typeof raw !== "string") {
    return res.status(400).json({
      statusCode: 400,
      Status: "Failed",
      Message: "_dataToJson must be a stringified JSON array"
    });
  }

  let payload: any[];
  try {
    payload = JSON.parse(raw);
    
    // Ensure it's an array
    if (!Array.isArray(payload)) {
      payload = [payload]; // Wrap single object in array
    }
  } catch {
    return res.status(400).json({
      statusCode: 400,
      Status: "Failed",
      Message: "Invalid JSON string"
    });
  }

  // Validate array is not empty
  if (payload.length === 0) {
    return res.status(400).json({
      statusCode: 400,
      Status: "Failed",
      Message: "Empty data array"
    });
  }

  // 🔔 Initial SSE update (FE monitoring)
  emitStatus(req.client.ClientVCApiKey, {
    AMC: req.client.ClientSathiCurrentStatus,
    SyncAllowed: req.client.ClientSathiCurrentStatus === "Live",
    Tally: "Connected",
    Server: "Connected",
    Records: payload.length
  });

  try {
    // 🚦 Process ALL batches and WAIT for completion
    const results = await processRecordsAndWait(payload, req.client);

    // ✅ Send combined response after ALL batches complete
    return res.status(200).json({
      statusCode: 200,
      Status: "Success",
      Message: "Request processed successfully",
      data: results
    });

  } catch (error: any) {
    // ❌ Send error response if processing fails
    return res.status(500).json({
      statusCode: 500,
      Status: "Failed",
      Message: error.message || "Processing failed"
    });
  }
}