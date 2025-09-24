import { Router, Request, Response, NextFunction } from "express";
import axios, { AxiosError } from "axios";
import validateApiKey from "../../../../utils/validateApiKey";
import {BASE_URLS} from "../../../../config/constants";
import logApiError from "../../../../utils/logError";
import flightSearchResult from "../../../../data/tp/flightSearchResults.json";
import { RuntimeSecrets } from "../../../../config/getRuntimeSecrets";

const setupTpFlightPollRoute = (router: Router, secrets: RuntimeSecrets): void => {
  router.post(
    "/v1/flight_search_results",
    validateApiKey(secrets.internalProxyApiKey),
    async (req: Request, res: Response, _next: NextFunction) => {
      const uuid = req.query.uuid as string | undefined;
      const url = `${BASE_URLS.travelpayout}/flight_search_results?uuid=${encodeURIComponent(
        uuid || ""
      )}`;
      const useLiveData = req.query.live !== "false";

      if (useLiveData) {
        try {
          const response = await axios.post(url, undefined, {
            headers: {
              "x-api-key": secrets.travelpayoutApiKey,
            },
          });

          res.status(response.status).json(response.data);
        } catch (err: any) {
          const axiosErr = err as AxiosError;
          logApiError(err, req, "Travelpayout Poll error:");

          const status = axiosErr.response?.status || 500;
          const data =
            axiosErr.response?.data || { error: axiosErr.message || "Unknown error" };

          res.status(status).json(data);
        }
      } else {
        res.status(200).json(flightSearchResult);
      }
    }
  );
};

export default setupTpFlightPollRoute;
