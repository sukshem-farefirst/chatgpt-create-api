import { Router, Request, Response } from "express";
import axios from "axios";
import validateApiKey from "../../../../../utils/validateApiKey";
import parseSafeJsonBody from "../../../../../utils/parseSafeJsonBody";
import { BASE_URLS, HEADERS } from "../../../../../config/constants";
import { RuntimeSecrets } from "../../../../../config/getRuntimeSecrets";
import { handleApiError } from "../../../../../utils/handleApiError";

let flightIndicativePriceStatic: Record<string, any> | null = null;

const setupFlightIndicativeRoute = (
  router: Router,
  secrets: RuntimeSecrets
): void => {
  router.post(
    "/v3/flights/indicative/search",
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
            `${BASE_URLS.skyscanner}/flights/indicative/search`,
            requestBody,
            {
              headers: {
                [HEADERS.SKYSCANNER_API_KEY]: secrets.skyscannerApiKey,
              },
            }
          );

          res.status(response.status).json(response.data);
          return;
        } catch (err: unknown) {
          handleApiError(err, req, res, "Skyscanner indicative price error:");
          return;
        }
      } else {
        try {
          if (!flightIndicativePriceStatic) {
            flightIndicativePriceStatic = require("../../../../../data/ss/flight/indicative/indicativePrice.json");
          }
          res.status(200).json(flightIndicativePriceStatic);
          return;
        } catch (error) {
          res.status(500).json({
            code: 500,
            message: "Failed to load indicative price static data",
          });
          return;
        }
      }
    }
  );
};

export default setupFlightIndicativeRoute;
