import { Router, Request, Response } from "express";
import axios from "axios";
import validateApiKey from "../../../../../utils/validateApiKey";
import { BASE_URLS, HEADERS } from "../../../../../config/constants";
import logApiError from "../../../../../utils/logError";
import { RuntimeSecrets } from "../../../../../config/getRuntimeSecrets";

let carHirePollStatic: Record<string, any> | null = null;

const setupCarHirePollRoute = (
  router: Router,
  secrets: RuntimeSecrets
): void => {
  router.post(
    "/v1/carhire/live/search/poll/:poll",
    validateApiKey(secrets.internalProxyApiKey),
    async (req: Request, res: Response) => {
      const sessionToken = req.params.poll;
      const url = `${BASE_URLS.skyscannerV1}/carhire/live/search/poll/${sessionToken}`;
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
          const response = await axios.post(url, null, {
            headers: {
              [HEADERS.SKYSCANNER_API_KEY]: secrets.skyscannerApiKey,
            },
          });

          res.status(response.status).json(response.data);
        } catch (err: unknown) {
          logApiError(err, req, "Skyscanner CarHire Poll Api error:");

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
          if (!carHirePollStatic) {
            carHirePollStatic = require("../../../../../data/ss/carHire/live/poll.json");
          }
          res.status(200).json(carHirePollStatic);
        } catch (error) {
          res.status(500).json({
            code: 500,
            message: "Failed to load carHire poll static data",
          });
        }
      }
    }
  );
};

export default setupCarHirePollRoute;
