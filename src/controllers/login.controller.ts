import { Request, Response } from "express";
import { fetchClientLoginData } from "../services/login.service";

export async function loginController(req: Request, res: Response) {
    const { ownerCode, serialKey } = req.body;

    if (!serialKey || !ownerCode) {
        return res.status(400).json({
            statusCode: 400,
            Status: "Failed",
            Message: "serialKey and ownerCode are required"
        });
    }

    try {
        const result = await fetchClientLoginData(ownerCode, serialKey);

        return res.status(200).json(result);

    } catch (error: any) {
        return res.status(500).json({
            statusCode: 500,
            Status: "Failed",
            Message: "Login failed",
        });
    }
}
