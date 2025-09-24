import { Router, Request, Response, NextFunction } from "express";
import axios, { AxiosError } from "axios";
import validateApiKey from "../../../../../utils/validateApiKey";
import parseSafeJsonBody from "../../../../../utils/parseSafeJsonBody";
import {BASE_URLS} from "../../../../../config/constants";
import logApiError from "../../../../../utils/logError";
import flightCreateStatic from "../../../../../data/ss/flight/itineraryRefresh/create.json";
import { RuntimeSecrets } from "../../../../../config/getRuntimeSecrets";

const setupRefreshCreateRoute = (router: Router, secrets: RuntimeSecrets): void => {
  router.post(
    "/v3/flights/live/itineraryrefresh/create/:token",
    validateApiKey(secrets.internalProxyApiKey),
    async (req: Request, res: Response, _next: NextFunction) => {
      const sessionToken = req.params.token;
      const requestBody = parseSafeJsonBody(req.body);
      const useLiveData = req.query.live !== "false";

      if (useLiveData) {
        try {
          const response = await axios.post(
            `${BASE_URLS.skyscanner}/flights/live/itineraryrefresh/create/${encodeURIComponent(sessionToken)}`,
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
          logApiError(err, req, "Skyscanner itineraryrefresh create error:");

          const status = axiosErr.response?.status || 500;
          const data =
            axiosErr.response?.data || { error: axiosErr.message || "Unknown error" };

          return res.status(status).json(data); // <-- add return
        }
      } else {
        return res.status(200).json(flightCreateStatic); // already returning
      }
    }
  );
};

export default setupRefreshCreateRoute;
