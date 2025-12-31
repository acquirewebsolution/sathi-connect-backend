import { Request, Response } from "express";

const clients = new Map<string, Response>();

export function streamStatus(req: Request, res: Response) {
  const { clientId } = req.params;
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.flushHeaders();

  clients.set(clientId, res);
}

export function emitStatus(clientId: string, data: any) {
  const res = clients.get(clientId);
  if (res) {
    res.write(`data: ${JSON.stringify(data)}\n\n`);
  }
}
