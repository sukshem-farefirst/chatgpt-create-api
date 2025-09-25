import { Router, Request, Response } from "express";
import axios from "axios";
import validateApiKey from "../../../../utils/validateApiKey";
import { BASE_URLS, HEADERS } from "../../../../config/constants";
import { RuntimeSecrets } from "../../../../config/getRuntimeSecrets";
import { handleApiError } from "../../../../utils/handleApiError";

let flightSearchResultStatic: Record<string, any> | null = null;

const setupTpFlightPollRoute = (
  router: Router,
  secrets: RuntimeSecrets
): void => {
  router.post(
    "/v1/flight_search_results",
    validateApiKey(secrets.internalProxyApiKey),
    async (req: Request, res: Response) => {
      const uuid = req.query.uuid as string | undefined;
      const url = `${
        BASE_URLS.travelpayout
      }/flight_search_results?uuid=${encodeURIComponent(uuid || "")}`;

      const useLiveData = req.query.live === "true";

      if (!secrets.travelpayoutApiKey) {
        res.status(500).json({
          code: 500,
          message: "Missing TravelPayouts API key in secrets",
        });
        return;
      }

      if (useLiveData) {
        try {
          const response = await axios.post(url, undefined, {
            headers: {
              [HEADERS.TRAVELPAYOUTS_API_KEY]: secrets.travelpayoutApiKey,
            },
          });

          res.status(response.status).json(response.data);
          return;
        } catch (err: unknown) {
          handleApiError(err, req, res, "TravelPayouts flight search poll error:");
          return;
        }
      } else {
        try {
          if (!flightSearchResultStatic) {
            flightSearchResultStatic = require("../../../../data/tp/flightSearchResults.json");
          }
          res.status(200).json(flightSearchResultStatic);
          return;
        } catch (error) {
          res.status(500).json({
            code: 500,
            message: "Failed to load flightSearchResultStatic static data",
          });
          return;
        }
      }
    }
  );
};

export default setupTpFlightPollRoute;
