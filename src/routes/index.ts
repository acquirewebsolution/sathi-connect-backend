import { Router } from "express";
import { ppiController } from "../controllers/ppi.controller";
import { streamStatus } from "../utils/status.util";
import { crmAuthenticate } from "../middlewares/crm-auth.middleware";
import { loginController } from "../controllers/login.controller";

const router = Router();

/**
 * Main data processing endpoint
 * Waits for all batches to complete before responding
 */
router.get(
  "/:ClientVCApiKey/:serialKey/:ownerCode/:apitype",
  crmAuthenticate,
  ppiController
);

// Also support POST for larger payloads
router.post(
  "/:ClientVCApiKey/:serialKey/:ownerCode/:apitype",
  crmAuthenticate,
  ppiController
);

/**
 * SSE endpoint for realtime FE monitoring
 */
router.get("/status/:ClientVCApiKey", streamStatus);

/**
 * Login endpoint
 */
router.post("/api/auth/login", loginController);

export default router;