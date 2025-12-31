import { Request, Response } from "express";
import { processRecords } from "../queues/throttle.queue";
import { emitStatus } from "../utils/status.util";

export async function ppiController(req: any, res: Response) {
  const raw = req.body.data_to_json;

  if (!raw || typeof raw !== "string") {
    return res.status(400).json({ message: "data_to_json must be string" });
  }

  const records = JSON.parse(raw);
  if (!Array.isArray(records)) {
    return res.status(400).json({ message: "data_to_json must be array" });
  }

  emitStatus(req.client.clientId, {
    AMC: "Active",
    SyncAllowed: true,
    Records: records.length
  });

  const responses = await processRecords(records, req.client);

  return res.json({
    status: "success",
    msg: "Sync completed",
    data: responses
  });
}
