import { Request, Response, NextFunction } from "express";
import axios from "axios";

const CRM_URL = "https://sathicrm.sugamsofttech.com/AppDataKrushi/";

export async function crmAuthenticate(
  req: any,
  res: Response,
  next: NextFunction
) {
  const { ClientVCApiKey, serialKey, ownerCode } = req.params;

  try {
    const { data } = await axios.post(CRM_URL, {
      ownerCode,
      serialKey: Number(serialKey)
    });

    // Validate response
    if (data?.Status !== "Success") {
      return res.status(401).json({
        statusCode: 401,
        Status: "Failed",
        Message: "Authentication failed"
      });
    }

    // Validate ClientVCApiKey matches
    if (data?.data?.ClientVCApiKey !== ClientVCApiKey) {
      return res.status(401).json({
        statusCode: 401,
        Status: "Failed",
        Message: "Invalid client API key"
      });
    }

    // Check AMC status
    if (data?.data?.ClientSathiCurrentStatus !== "Live") {
      return res.status(200).json({
        statusCode: 200,
        Status: "Blocked",
        Message: "AMC expired or demo. Data not synchronized.",
        AMCStatus: data?.data?.ClientSathiCurrentStatus
      });
    }

    // Attach client data for downstream use
    req.client = data.data;
    next();

  } catch (err: any) {
    console.error("CRM Auth Error:", err.message);
    return res.status(500).json({
      statusCode: 500,
      Status: "Failed",
      Message: "Authentication service unavailable"
    });
  }
}