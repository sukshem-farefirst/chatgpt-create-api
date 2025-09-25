import { Router, Request, Response } from "express";
import axios from "axios";
import validateApiKey from "../../../../utils/validateApiKey";
import { BASE_URLS, HEADERS } from "../../../../config/constants";
import { RuntimeSecrets } from "../../../../config/getRuntimeSecrets";
import { handleApiError } from "../../../../utils/handleApiError";

let marketStatic: Record<string, any> | null = null;

const setupMarketsRoute = (router: Router, secrets: RuntimeSecrets): void => {
  router.get(
    "/v3/culture/markets/:locale",
    validateApiKey(secrets.internalProxyApiKey),
    async (req: Request, res: Response): Promise<void> => {
      const locale = req.params.locale;
      const useLiveData = req.query.live === "true";

      if (useLiveData) {
        try {
          const response = await axios.get(
            `${BASE_URLS.skyscanner}/culture/markets/${locale}`,
            {
              headers: {
                [HEADERS.SKYSCANNER_API_KEY]: secrets.skyscannerApiKey,
              },
            }
          );

          res.status(response.status).json(response.data);
          return;
        } catch (err: unknown) {
          handleApiError(err, req, res, "Skyscanner culture markets error:");
          return;
        }
      } else {
        try {
          if (!marketStatic) {
            marketStatic = require("../../../../data/ss/culture/markets.json");
          }
          res.status(200).json(marketStatic);
          return;
        } catch (error) {
          res.status(500).json({
            code: 500,
            message: "Failed to load culture markets static data",
          });
          return;
        }
      }
    }
  );
};

export default setupMarketsRoute;
