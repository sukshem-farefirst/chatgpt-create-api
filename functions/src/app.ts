import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import bodyParser from "body-parser";

import registerSsRouter from "./api/v1/ss";
import registerTpRouter from "./api/v1/tp";
import registerVisaRoutes from "./api/v1/visa";
import registerUserRouter from "./api/v1/users";
import registerMarketingUserRouter from "./api/v1/marketing-data";
import registerUtilsRouter from "./api/v1/utils";
import { RuntimeSecrets } from "./config/getRuntimeSecrets";
import allowedOrigins from "./config/cors";

function createExpressApp(secrets: RuntimeSecrets) {
  const app = express();

  // CORS middleware
  const corsOptions = {
    origin: (
      origin: string | undefined,
      callback: (err: Error | null, allow?: boolean) => void
    ) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        console.warn(`Blocked CORS request from: ${origin}`);
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  };
  app.use(cors(corsOptions));

  // Body parser middleware
  app.use(bodyParser.json());

  // Register routers
  app.use("/api/v1/ss", registerSsRouter(secrets));
  app.use("/api/v1/tp", registerTpRouter(secrets));
  app.use("/api/v1/visa", registerVisaRoutes(secrets));
  app.use("/api/v1/users", registerUserRouter(secrets));
  app.use("/api/v1/marketing-data", registerMarketingUserRouter(secrets));
  app.use("/api/v1/utils", registerUtilsRouter(secrets));

  // Health check route
  app.get("/", (req: Request, res: Response) => res.send("Proxy API running"));

  // 404 handler
  app.use((req: Request, res: Response) => {
    console.warn(`404 - Not Found: ${req.method} ${req.originalUrl}`);
    res.status(404).json({ code: 404, message: "HTTP 404 Not Found" });
  });

  // Global error handler
  app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
    console.error("Unhandled error:", err);
    res.status(500).json({ error: err.message });
  });

  return app;
}

export default createExpressApp;
