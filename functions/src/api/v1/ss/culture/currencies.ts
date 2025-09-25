import { Router, Request, Response } from "express";
import axios from "axios";
import validateApiKey from "../../../../utils/validateApiKey";
import { BASE_URLS, HEADERS } from "../../../../config/constants";
import { handleApiError } from "../../../../utils/handleApiError";
import { RuntimeSecrets } from "../../../../config/getRuntimeSecrets";

let currencyStatic: Record<string, any> | null = null;

const setupCurrenciesRoute = (
  router: Router,
  secrets: RuntimeSecrets
): void => {
  router.get(
    "/v3/culture/currencies",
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
          const response = await axios.get(
            `${BASE_URLS.skyscanner}/culture/currencies`,
            {
              headers: {
                [HEADERS.SKYSCANNER_API_KEY]: secrets.skyscannerApiKey,
              },
            }
          );

          res.status(response.status).json(response.data);
          return;
        } catch (err: unknown) {
          handleApiError(err, req, res, "Skyscanner Currency Api error:");
          return;
        }
      } else {
        try {
          if (!currencyStatic) {
            currencyStatic = require("../../../../data/ss/culture/currencies.json");
          }
          res.status(200).json(currencyStatic);
          return;
        } catch (error) {
          res.status(500).json({
            code: 500,
            message: "Failed to load currency static data",
          });
          return;
        }
      }
    }
  );
};

export default setupCurrenciesRoute;
