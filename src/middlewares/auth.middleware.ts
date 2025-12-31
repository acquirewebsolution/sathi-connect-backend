import { Request, Response, NextFunction } from "express";
import { validateAMC } from "../services/amc.service";

export async function authenticate(req: any, res: Response, next: NextFunction) {
  const { clientId, clientSecret, serialKey } = req.params;

  const result = await validateAMC(clientId, clientSecret, serialKey);

  if (!result.allowed) {
    return res.status(200).json({
      status: 200,
      msgType: "notification",
      message: "AMC expired or demo. Data not synchronized."
    });
  }

  req.client = result.client;
  next();
}
