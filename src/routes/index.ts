import { Router } from "express";
import { ppiController } from "../controllers/ppi.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { streamStatus } from "../utils/status.util";

const router = Router();

router.post("/:clientId/:clientSecret/:serialKey/ppi", authenticate, ppiController);
router.get("/status/:clientId", streamStatus);

export default router;
