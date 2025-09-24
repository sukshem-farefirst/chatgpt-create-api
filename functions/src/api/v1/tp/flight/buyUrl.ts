import { Router, Request, Response, NextFunction } from "express";
import axios, { AxiosError } from "axios";
import validateApiKey from "../../../../utils/validateApiKey";
import {BASE_URLS} from "../../../../config/constants";
import logApiError from "../../../../utils/logError";
import buyUrl from "../../../../data/tp/buyUrl.json";
import { RuntimeSecrets } from "../../../../config/getRuntimeSecrets";

const setupTpFlightBuyUrlRoute = (router: Router, secrets: RuntimeSecrets): void => {
  router.post(
    "/v1/flight_search/:uuid/clicks/:termsUrl.json",
    validateApiKey(secrets.internalProxyApiKey),
    async (req: Request, res: Response, _next: NextFunction) => {
      const useLiveData = req.query.live !== "false";

      if (useLiveData) {
        try {
          const { uuid, termsUrl } = req.params;
          const marker = secrets.travelpayoutMarker;

          const url = `${BASE_URLS.travelpayout}/flight_searches/${uuid}/clicks/${termsUrl}.json?marker=${marker}`;

          const response = await axios.post(url, null, {
            headers: {
              "x-api-key": secrets.travelpayoutApiKey,
              "User-Agent": "FareFirst/1.0.0",
            },
          });

          return res.status(response.status).json(response.data); // <-- add return
        } catch (err: any) {
          const axiosErr = err as AxiosError;
          logApiError(err, req, "Travelpayout BuyURL error:");

          const status = axiosErr.response?.status || 500;
          const data =
            axiosErr.response?.data || { error: axiosErr.message || "Unknown error" };

          return res.status(status).json(data); // <-- add return
        }
      } else {
        return res.status(200).json(buyUrl); // <-- already returns
      }
    }
  );
};

export default setupTpFlightBuyUrlRoute;
