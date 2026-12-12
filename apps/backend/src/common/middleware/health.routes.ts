import { Router } from "express";
import { prisma } from "../../config/database";

const router = Router();

router.get("/", async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    return res.status(200).json({
      success: true,
      message: "Trading Executor API is healthy",
      services: {
        api: "UP",
        database: "UP",
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Health check failed:", error);

    return res.status(503).json({
      success: false,
      message: "Service unavailable",
      services: {
        api: "UP",
        database: "DOWN",
      },
      timestamp: new Date().toISOString(),
    });
  }
});

export default router;