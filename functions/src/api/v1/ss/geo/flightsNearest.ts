import { Router, Request, Response, NextFunction } from "express";
import axios, { AxiosError } from "axios";
import validateApiKey from "../../../../utils/validateApiKey";
import {BASE_URLS} from "../../../../config/constants";
import logApiError from "../../../../utils/logError";
import geoFlightStatic from "../../../../data/ss/geo/geoFlightNearest.json";
import { RuntimeSecrets } from "../../../../config/getRuntimeSecrets";

const setupFlightNearestRoute = (router: Router, secrets: RuntimeSecrets): void => {
  router.post(
    "/v3/geo/hierarchy/flights/nearest",
    validateApiKey(secrets.internalProxyApiKey),
    async (req: Request, res: Response, _next: NextFunction) => {
      const requestBody = req.body;
      const useLiveData = req.query.live !== "false";

      if (useLiveData) {
        try {
          const response = await axios.post(
            `${BASE_URLS.skyscanner}/geo/hierarchy/flights/nearest`,
            requestBody,
            {
              headers: {
                "x-api-key": secrets.skyscannerApiKey,
              },
            }
          );

          return res.status(response.status).json(response.data); // <-- add return
        } catch (err: any) {
          const axiosErr = err as AxiosError;
          logApiError(err, req, "Skyscanner Flight Nearest API error:");

          const status = axiosErr.response?.status || 500;
          const data =
            axiosErr.response?.data || { error: axiosErr.message || "Unknown error" };

          return res.status(status).json(data); // <-- add return
        }
      } else {
        return res.status(200).json(geoFlightStatic);
      }
    }
  );
};

export default setupFlightNearestRoute;
