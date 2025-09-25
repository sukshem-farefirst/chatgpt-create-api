import { Router, Request, Response } from "express";
import axios from "axios";
import validateApiKey from "../../../../utils/validateApiKey";
import generateSignature from "../../../../utils/generateSignature";
import parseSafeJsonBody from "../../../../utils/parseSafeJsonBody";
import { BASE_URLS, HEADERS } from "../../../../config/constants";
import { RuntimeSecrets } from "../../../../config/getRuntimeSecrets";
import { handleApiError } from "../../../../utils/handleApiError";

let flightSearchStatic: Record<string, any> | null = null;

const setupTpFlightSearchRoute = (
  router: Router,
  secrets: RuntimeSecrets
): void => {
  router.post(
    "/v1/flight_search",
    validateApiKey(secrets.internalProxyApiKey),
    async (req: Request, res: Response): Promise<void> => {
      const requestBody = parseSafeJsonBody(req.body);

      if (!requestBody) {
        res.status(400).json({ error: "Invalid JSON body" });
        return;
      }

      if (!secrets.travelpayoutApiKey) {
        res.status(500).json({
          code: 500,
          message: "Missing TravelPayout API key in secrets",
        });
        return;
      }

      const useLiveData = req.query.live === "true";

      if (useLiveData) {
        try {
          const enrichedBody = {
            ...requestBody,
            marker: secrets.travelpayoutMarker,
            host: secrets.travelpayoutHost,
          };

          const signature = generateSignature(
            enrichedBody,
            secrets.travelpayoutApiKey
          );

          const finalPayload = { ...enrichedBody, signature };

          const response = await axios.post(
            `${BASE_URLS.travelpayout}/flight_search`,
            finalPayload,
            {
              headers: {
                [HEADERS.TRAVELPAYOUTS_API_KEY]: secrets.travelpayoutApiKey,
                "User-Agent": "FareFirst/1.0.0",
              },
            }
          );

          res.status(response.status).json(response.data);
          return;
        } catch (err: unknown) {
          handleApiError(err, req, res, "Travelpayout flight search error");
          return;
        }
      } else {
        try {
          if (!flightSearchStatic) {
            flightSearchStatic = require("../../../../data/tp/flightSearch.json");
          }
          res.status(200).json(flightSearchStatic);
          return;
        } catch {
          res.status(500).json({
            code: 500,
            message: "Failed to load flight search static data",
          });
          return;
        }
      }
    }
  );
};

export default setupTpFlightSearchRoute;
