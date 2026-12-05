import app from "./app";
import { env } from "./config/env";
import { prisma } from "./config/database";

const startServer = async () => {
  try {
    await prisma.$connect();

    const server = app.listen(env.PORT, () => {
      console.log(`Server running on port ${env.PORT}`);
      console.log(`Health: http://localhost:${env.PORT}/health`);
    });

    const shutdown = async (signal: string) => {
      console.log(`${signal} received. Shutting down...`);

      server.close(async () => {
        try {
          await prisma.$disconnect();
          console.log("Database disconnected");
          process.exit(0);
        } catch (error) {
          console.error("Shutdown error:", error);
          process.exit(1);
        }
      });

      setTimeout(() => {
        console.error("Graceful shutdown timed out");
        process.exit(1);
      }, 10000).unref();
    };

    process.on("SIGTERM", () => void shutdown("SIGTERM"));
    process.on("SIGINT", () => void shutdown("SIGINT"));
  } catch (error) {
    console.error("Server startup failed:", error);
    await prisma.$disconnect();
    process.exit(1);
  }
};

void startServer();