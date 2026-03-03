import { Router, Request, Response } from "express";
import axios from "axios";
import validateApiKey from "../../../../../utils/validateApiKey";
import parseSafeJsonBody from "../../../../../utils/parseSafeJsonBody";
import { BASE_URLS, HEADERS } from "../../../../../config/constants";
import { RuntimeSecrets } from "../../../../../config/getRuntimeSecrets";
import { handleApiError } from "../../../../../utils/handleApiError";

let flightCreateStatic: Record<string, any> | null = null;
const setupFlightCreateRoute = (
  router: Router,
  secrets: RuntimeSecrets,
): void => {
  router.post(
    "/v3/flights/live/search/create",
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
            `${BASE_URLS.skyscanner}/flights/live/search/create`,
            requestBody,
            {
              headers: {
                [HEADERS.SKYSCANNER_API_KEY]: secrets.skyscannerApiKey,
              },
            },
          );

          res.status(response.status).json(response.data);

          console.log(response.data);
          
          return;
        } catch (err: unknown) {
          handleApiError(
            err,
            req,
            res,
            "Skyscanner flights live create error:",
          );
          return;
        }
      } else {
        try {
          if (!flightCreateStatic) {
            flightCreateStatic = require("../../../../../data/ss/flight/live/create.json");
          }
          res.status(200).json(flightCreateStatic);
          return;
        } catch (error) {
          res.status(500).json({
            code: 500,
            message: "Failed to load flight live create static data",
          });
          return;
        }
      }
    },
  );
};

export default setupFlightCreateRoute;
