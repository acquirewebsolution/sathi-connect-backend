import { Request, Response } from "express";

interface SSEClient {
  res: Response;
  connectedAt: Date;
}

const clients = new Map<string, SSEClient>();

/**
 * SSE Stream handler for frontend monitoring
 */
export function streamStatus(req: Request, res: Response) {
  const { ClientVCApiKey } = req.params;

  // Set SSE headers
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no"); // For nginx
  res.flushHeaders();

  // Send initial connection confirmation
  res.write(`data: ${JSON.stringify({ 
    step: "Connected", 
    message: "SSE connection established",
    timestamp: new Date().toISOString()
  })}\n\n`);

  // Store client connection
  clients.set(ClientVCApiKey, {
    res,
    connectedAt: new Date()
  });

  console.log(`SSE Client connected: ${ClientVCApiKey}`);

  // Handle client disconnect
  req.on("close", () => {
    clients.delete(ClientVCApiKey);
    console.log(`SSE Client disconnected: ${ClientVCApiKey}`);
  });

  // Keep-alive ping every 30 seconds
  const keepAlive = setInterval(() => {
    if (clients.has(ClientVCApiKey)) {
      res.write(`: ping\n\n`);
    } else {
      clearInterval(keepAlive);
    }
  }, 30000);
}

/**
 * Emit status update to connected frontend client
 */
export function emitStatus(clientKey: string, data: any) {
  const client = clients.get(clientKey);
  
  if (client) {
    const payload = {
      ...data,
      timestamp: new Date().toISOString()
    };
    
    client.res.write(`data: ${JSON.stringify(payload)}\n\n`);
  }
}

/**
 * Check if client is connected
 */
export function isClientConnected(clientKey: string): boolean {
  return clients.has(clientKey);
}

/**
 * Get count of connected clients
 */
export function getConnectedClientsCount(): number {
  return clients.size;
}