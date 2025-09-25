import { Router, Request, Response } from "express";
import axios from "axios";
import validateApiKey from "../../../../utils/validateApiKey";
import { BASE_URLS, HEADERS } from "../../../../config/constants";
import { RuntimeSecrets } from "../../../../config/getRuntimeSecrets";
import { handleApiError } from "../../../../utils/handleApiError";

let flightAutosuggestStatic: Record<string, any> | null = null;

const setupFlightsRoute = (router: Router, secrets: RuntimeSecrets): void => {
  router.post(
    "/v3/autosuggest/flights",
    validateApiKey(secrets.internalProxyApiKey),
    async (req: Request, res: Response) => {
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
            `${BASE_URLS.skyscanner}/autosuggest/flights`,
            req.body,
            {
              headers: {
                [HEADERS.SKYSCANNER_API_KEY]: secrets.skyscannerApiKey,
              },
            }
          );

          res.status(response.status).json(response.data);
          return;
        } catch (err: unknown) {
          handleApiError(
            err,
            req,
            res,
            "Skyscanner Autosuggest Flight Api error:"
          );
          return;
        }
      } else {
        try {
          if (!flightAutosuggestStatic) {
            flightAutosuggestStatic = require("../../../../data/ss/autosuggest/flights-autosuggest.json");
          }
          res.status(200).json(flightAutosuggestStatic);
          return;
        } catch (error) {
          res.status(500).json({
            code: 500,
            message: "Failed to load flight-autosuggest static data",
          });
          return;
        }
      }
    }
  );
};

export default setupFlightsRoute;
