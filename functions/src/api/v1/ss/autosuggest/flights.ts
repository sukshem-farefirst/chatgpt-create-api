import { Router, Request, Response, NextFunction } from "express";
import axios, { AxiosError } from "axios";
import validateApiKey from "../../../../utils/validateApiKey";
import {BASE_URLS} from "../../../../config/constants";
import logApiError from "../../../../utils/logError";
import flightAutosuggestStatic from "../../../../data/ss/autosuggest/flights-autosuggest.json";
import { RuntimeSecrets } from "../../../../config/getRuntimeSecrets";

const setupFlightsRoute = (router: Router, secrets: RuntimeSecrets): void => {
  router.post(
    "/v3/autosuggest/flights",
    validateApiKey(secrets.internalProxyApiKey),
    async (req: Request, res: Response, next: NextFunction) => {
      const useLiveData = req.query.live !== "false";

      if (useLiveData) {
        try {
          const response = await axios.post(
            `${BASE_URLS.skyscanner}/autosuggest/flights`,
            req.body,
            {
              headers: {
                "x-api-key": secrets.skyscannerApiKey,
              },
            }
          );

          res.status(response.status).json(response.data);
        } catch (err: any) {
          const axiosErr = err as AxiosError;
          logApiError(err, req, "Skyscanner Autosuggest flight error:");

          const status = axiosErr.response?.status || 500;
          const data = axiosErr.response?.data || { error: axiosErr.message || "Unknown error" };

          res.status(status).json(data);
        }
      } else {
        res.status(200).json(flightAutosuggestStatic);
      }
    }
  );
};

export default setupFlightsRoute;
