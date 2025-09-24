import { Router, Request, Response, NextFunction } from "express";
import axios, { AxiosError } from "axios";
import validateApiKey from "../../../../../utils/validateApiKey";
import parseSafeJsonBody from "../../../../../utils/parseSafeJsonBody";
import {BASE_URLS} from "../../../../../config/constants";
import logApiError from "../../../../../utils/logError";
import carHireCreateStatic from "../../../../../data/ss/carHire/live/create.json";
import { RuntimeSecrets } from "../../../../../config/getRuntimeSecrets";

const setupCarHireCreateRoute = (
  router: Router,
  secrets: RuntimeSecrets
): void => {
  router.post(
    "/v1/carhire/live/search/create",
    validateApiKey(secrets.internalProxyApiKey),
    async (req: Request, res: Response, next: NextFunction) => {
      const requestBody = parseSafeJsonBody(req.body);
      const useLiveData = req.query.live !== "false";

      if (useLiveData) {
        try {
          const response = await axios.post(
            `${BASE_URLS.skyscannerV1}/carhire/live/search/create`,
            requestBody,
            {
              headers: {
                "x-api-key": secrets.skyscannerApiKey,
              },
            }
          );

          res.status(response.status).json(response.data);
        } catch (err: any) {
          const axiosErr = err as AxiosError;
          logApiError(err, req, "Skyscanner carhire live create error:");

          const status = axiosErr.response?.status || 500;
          const data = axiosErr.response?.data || {
            error: axiosErr.message || "Unknown error",
          };

          res.status(status).json(data);
        }
      } else {
        res.status(200).json(carHireCreateStatic);
      }
    }
  );
};

export default setupCarHireCreateRoute;
