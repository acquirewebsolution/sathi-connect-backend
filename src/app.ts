import express from "express";
import helmet from "helmet";
import cors from "cors";
import routes from "./routes";

const app = express();

// Parse JSON bodies (for POST requests)
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// Security headers
app.use(helmet({
  contentSecurityPolicy: false // Allow SSE
}));

// CORS
app.use(cors({
  origin: "*",
  methods: ["GET", "POST"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

// Routes
app.use("/", routes);
app.get("/health", (_, res) => res.send("OK"));
// Health check
// app.get("/health", (req, res) => {
//   res.json({ status: "ok", timestamp: new Date().toISOString() });
// });

export default app;