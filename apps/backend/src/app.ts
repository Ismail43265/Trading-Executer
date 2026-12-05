import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";

import { env } from "./config/env";
import healthRoutes from "./common/middleware/health.routes";
import { errorMiddleware } from "./common/middleware/error.middleware";

const app = express();

// Security headers
app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin: env.FRONTEND_URL,
    credentials: true,
  })
);

// Request parsers
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Health check
app.use("/health", healthRoutes);

// Global error handler (always near the end)
app.use(errorMiddleware);

export default app;