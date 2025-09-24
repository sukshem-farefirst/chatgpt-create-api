import { Router, Request, Response } from "express";
import axios from "axios";
import validateApiKey from "../../../../../utils/validateApiKey";
import parseSafeJsonBody from "../../../../../utils/parseSafeJsonBody";
import { BASE_URLS, HEADERS } from "../../../../../config/constants";
import logApiError from "../../../../../utils/logError";
import { RuntimeSecrets } from "../../../../../config/getRuntimeSecrets";

let carHireCreateStatic: Record<string, any> | null = null;

const setupCarHireCreateRoute = (
  router: Router,
  secrets: RuntimeSecrets
): void => {
  router.post(
    "/v1/carhire/live/search/create",
    validateApiKey(secrets.internalProxyApiKey),
    async (req: Request, res: Response) => {
      const requestBody = parseSafeJsonBody(req.body);
      const useLiveData = req.query.live === "true";

      if (!secrets.skyscannerApiKey) {
        res.status(500).json({
          code: 500,
          message: "Missing Skyscanner API key in secrets",
        });
        return;
      }

      if (useLiveData) {
        try {
          const response = await axios.post(
            `${BASE_URLS.skyscannerV1}/carhire/live/search/create`,
            requestBody,
            {
              headers: {
                [HEADERS.SKYSCANNER_API_KEY]: secrets.skyscannerApiKey,
              },
            }
          );

          res.status(response.status).json(response.data);
        } catch (err: unknown) {
          logApiError(err, req, "Skyscanner carHire create Api error:");

          if (axios.isAxiosError(err)) {
            const status = err.response?.status || 500;
            res.status(status).json({
              code: status,
              message: err.message,
              details: err.response?.data,
            });
          } else {
            res.status(500).json({
              code: 500,
              message: "Unexpected error",
            });
          }
        }
      } else {
        try {
          if (!carHireCreateStatic) {
            carHireCreateStatic = require("../../../../../data/ss/carHire/live/create.json");
          }
          res.status(200).json(carHireCreateStatic);
        } catch (error) {
          res.status(500).json({
            code: 500,
            message: "Failed to load car create static data",
          });
        }
      }
    }
  );
};

export default setupCarHireCreateRoute;
