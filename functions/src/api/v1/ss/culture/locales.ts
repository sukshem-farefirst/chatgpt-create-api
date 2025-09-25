import { Router, Request, Response } from "express";
import axios from "axios";
import validateApiKey from "../../../../utils/validateApiKey";
import { BASE_URLS, HEADERS } from "../../../../config/constants";
import { RuntimeSecrets } from "../../../../config/getRuntimeSecrets";
import { handleApiError } from "../../../../utils/handleApiError";

let localeStatic: Record<string, any> | null = null;

const setupLocalesRoute = (router: Router, secrets: RuntimeSecrets): void => {
  router.get(
    "/v3/culture/locales",
    validateApiKey(secrets.internalProxyApiKey),
    async (req: Request, res: Response) => {
      const useLiveData = req.query.live == "true";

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
            `${BASE_URLS.skyscanner}/culture/locales`,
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
            "Skyscanner culture locale error:"
          );
          return;
        }
      } else {
        try {
          if (!localeStatic) {
            localeStatic = require("../../../../data/ss/culture/locales.json");
          }
          res.status(200).json(localeStatic);
          return;
        } catch (error) {
          res.status(500).json({
            code: 500,
            message: "Failed to load culture locale static data",
          });
          return;
        }
      }
    }
  );
};

export default setupLocalesRoute;