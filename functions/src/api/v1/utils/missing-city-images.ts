import { Router, Request, Response, NextFunction } from "express";
import validateApiKey from "../../../utils/validateApiKey";
import logApiError from "../../../utils/logError";
import parseSafeJsonBody from "../../../utils/parseSafeJsonBody";
import { db } from "../../../config/admin";
import { RuntimeSecrets } from "../../../config/getRuntimeSecrets";

const missingCityImageRoute = (router: Router, secrets: RuntimeSecrets): void => {
  router.post(
    "/missing-city-image",
    validateApiKey(secrets.internalProxyApiKey),
    async (req: Request, res: Response, _next: NextFunction) => {
      const requestBody = parseSafeJsonBody(req.body);

      try {
        await db
          .collection("utils")
          .doc("data")
          .collection("missingCityImages")
          .add({
            ...requestBody,
            created_at: new Date(),
          });

        return res.status(200).json({
          status: true,
          message: "Missing city images details stored successfully",
        });
      } catch (err: any) {
        logApiError(err, req, "Storing missing city image error:");

        const status = err?.response?.status || 500;
        const errorData = err?.response?.data || { error: err.message || "Unknown error" };

        return res.status(status).json(errorData);
      }
    }
  );
};

export default missingCityImageRoute;
