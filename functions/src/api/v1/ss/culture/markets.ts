import { Router, Request, Response, NextFunction } from "express";
import axios, { AxiosError } from "axios";
import validateApiKey from "../../../../utils/validateApiKey";
import {BASE_URLS} from "../../../../config/constants";
import logApiError from "../../../../utils/logError";
import marketStatic from "../../../../data/ss/culture/markets.json";
import { RuntimeSecrets } from "../../../../config/getRuntimeSecrets";

const setupMarketsRoute = (router: Router, secrets: RuntimeSecrets): void => {
  router.get(
    "/v3/culture/markets/:locale",
    validateApiKey(secrets.internalProxyApiKey),
    async (req: Request, res: Response, next: NextFunction) => {
      const locale = req.params.locale;
      const useLiveData = req.query.live !== "false";

      if (useLiveData) {
        try {
          const response = await axios.get(
            `${BASE_URLS.skyscanner}/culture/markets/${locale}`,
            {
              headers: {
                "x-api-key": secrets.skyscannerApiKey,
              },
            }
          );

          res.status(response.status).json(response.data);
        } catch (err: any) {
          const axiosErr = err as AxiosError;
          logApiError(err, req, "Skyscanner culture markets error:");

          const status = axiosErr.response?.status || 500;
          const data = axiosErr.response?.data || { error: axiosErr.message || "Unknown error" };

          res.status(status).json(data);
        }
      } else {
        res.status(200).json(marketStatic);
      }
    }
  );
};

export default setupMarketsRoute;
