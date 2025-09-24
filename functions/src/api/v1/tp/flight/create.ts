import { Router, Request, Response, NextFunction } from "express";
import axios, { AxiosError } from "axios";
import validateApiKey from "../../../../utils/validateApiKey";
import generateSignature from "../../../../utils/generateSignature";
import parseSafeJsonBody from "../../../../utils/parseSafeJsonBody";
import {BASE_URLS} from "../../../../config/constants";
import logApiError from "../../../../utils/logError";
import flightSearch from "../../../../data/tp/flightSearch.json";
import { RuntimeSecrets } from "../../../../config/getRuntimeSecrets";

const setupTpFlightSearchRoute = (router: Router, secrets: RuntimeSecrets): void => {
  router.post(
    "/v1/flight_search",
    validateApiKey(secrets.internalProxyApiKey),
    async (req: Request, res: Response, _next: NextFunction) => {
      const requestBody = parseSafeJsonBody(req.body);

      if (!requestBody) {
        return res.status(400).json({ error: "Invalid JSON body" });
      }

      const useLiveData = req.query.live !== "false";

      if (useLiveData) {
        try {
          const enrichedBody = {
            ...requestBody,
            marker: secrets.travelpayoutMarker,
            host: secrets.travelpayoutHost,
          };

          const signature = generateSignature(enrichedBody, secrets.travelpayoutApiKey);
          const finalPayload = { ...enrichedBody, signature };

          const response = await axios.post(
            `${BASE_URLS.travelpayout}/flight_search`,
            finalPayload,
            {
              headers: {
                "x-api-key": secrets.travelpayoutApiKey,
                "User-Agent": "FareFirst/1.0.0",
              },
            }
          );

          return res.status(response.status).json(response.data); // <-- add return
        } catch (err: any) {
          const axiosErr = err as AxiosError;
          logApiError(err, req, "Travelpayout Create error:");

          const status = axiosErr.response?.status || 500;
          const data =
            axiosErr.response?.data || { error: axiosErr.message || "Unknown error" };

          return res.status(status).json(data); // <-- add return
        }
      } else {
        return res.status(200).json(flightSearch); // <-- add return
      }
    }
  );
};

export default setupTpFlightSearchRoute;
