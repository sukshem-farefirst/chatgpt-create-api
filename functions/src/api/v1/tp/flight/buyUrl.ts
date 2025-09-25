import { Router, Request, Response, NextFunction } from "express";
import axios from "axios";
import validateApiKey from "../../../../utils/validateApiKey";
import { BASE_URLS, HEADERS } from "../../../../config/constants";
import { RuntimeSecrets } from "../../../../config/getRuntimeSecrets";
import { handleApiError } from "../../../../utils/handleApiError";

let buyUrlStatic: Record<string, any> | null = null;
const setupTpFlightBuyUrlRoute = (
  router: Router,
  secrets: RuntimeSecrets
): void => {
  router.post(
    "/v1/flight_search/:uuid/clicks/:termsUrl.json",
    validateApiKey(secrets.internalProxyApiKey),
    async (req: Request, res: Response, _next: NextFunction) => {
      const useLiveData = req.query.live === "true";

      if (useLiveData) {
        try {
          const { uuid, termsUrl } = req.params;
          const marker = secrets.travelpayoutMarker;

          const url = `${BASE_URLS.travelpayout}/flight_searches/${uuid}/clicks/${termsUrl}.json?marker=${marker}`;

          const response = await axios.post(url, null, {
            headers: {
              [HEADERS.TRAVELPAYOUTS_API_KEY]: secrets.travelpayoutApiKey,
              "User-Agent": "FareFirst/1.0.0",
            },
          });

          res.status(response.status).json(response.data);
          return;
        } catch (err: unknown) {
          handleApiError(err, req, res, "Travelpayout BuyURL error:");
          return;
        }
      } else {
        try {
          if (!buyUrlStatic) {
            buyUrlStatic = require("../../../../data/tp/buyUrl.json");
          }
          res.status(200).json(buyUrlStatic);
          return;
        } catch (error) {
          return res.status(500).json({
            code: 500,
            message: "Failed to buy url static data",
          });
        }
      }
    }
  );
};

export default setupTpFlightBuyUrlRoute;
