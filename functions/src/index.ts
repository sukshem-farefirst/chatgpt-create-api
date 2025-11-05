import { onRequest } from "firebase-functions/v2/https";
import secrets from "./config/secret";
import getRuntimeSecrets from "./config/getRuntimeSecrets";
import createExpressApp from "./app";
import { Request, Response } from "express";

let app: ReturnType<typeof createExpressApp> | undefined;

export const ffFunApi = onRequest(
  {
    memory: "512MiB",
    cpu: 0.5,
    timeoutSeconds: 90,
    minInstances: 0, //If colds starts, set 1 instance for warm start
    maxInstances: 60,
    concurrency: 80,
    secrets: [
      secrets.skyscannerApiKey,
      secrets.internalProxyApiKey,
      secrets.travelpayoutApiKey,
      secrets.travelpayoutMarker,
      secrets.travelpayoutHost,
    ],
  },
  (req: Request, res: Response) => {
    try {
      if (!app) {
        const runtimeSecrets = getRuntimeSecrets();
        app = createExpressApp(runtimeSecrets);
      }
      return app(req, res);
    } catch (error: any) {
      console.error("Error loading secrets or handling request:", error);
      res.status(500).json({ error: "Internal Server Error" });
    }
  }
);
