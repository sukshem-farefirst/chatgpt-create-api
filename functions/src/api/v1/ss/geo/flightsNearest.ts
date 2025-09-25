import { Router, Request, Response } from "express";
import axios from "axios";
import validateApiKey from "../../../../utils/validateApiKey";
import { BASE_URLS, HEADERS } from "../../../../config/constants";
import { RuntimeSecrets } from "../../../../config/getRuntimeSecrets";
import { handleApiError } from "../../../../utils/handleApiError";

let geoFlightStatic: Record<string, any> | null = null;
const setupFlightNearestRoute = (
  router: Router,
  secrets: RuntimeSecrets
): void => {
  router.post(
    "/v3/geo/hierarchy/flights/nearest",
    validateApiKey(secrets.internalProxyApiKey),
    async (req: Request, res: Response) => {
      const requestBody = req.body;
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
            `${BASE_URLS.skyscanner}/geo/hierarchy/flights/nearest`,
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
          handleApiError(err, req, res, "Skyscanner Flight Nearest API error:");
          return;
        }
      } else {
        try {
          if (!geoFlightStatic) {
            geoFlightStatic = require("../../../../data/ss/geo/geoFlightNearest.json");
          }
          res.status(200).json(geoFlightStatic);
          return;
        } catch (error) {
          res.status(500).json({
            code: 500,
            message: "Failed to load Flight Nearest static data",
          });
          return;
        }
      }
    }
  );
};

export default setupFlightNearestRoute;
