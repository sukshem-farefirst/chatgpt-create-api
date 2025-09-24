import { Router, Request, Response, NextFunction } from "express";
import axios, { AxiosError } from "axios";
import validateApiKey from "../../../../utils/validateApiKey";
import {BASE_URLS} from "../../../../config/constants";
import logApiError from "../../../../utils/logError";
import nearestCultureStatic from "../../../../data/ss/culture/nearestCulture.json";
import { RuntimeSecrets } from "../../../../config/getRuntimeSecrets";

const setupNearestCultureRoute = (router: Router, secrets: RuntimeSecrets): void => {
  router.get(
    "/v3/culture/nearestculture",
    validateApiKey(secrets.internalProxyApiKey),
    async (req: Request, res: Response, _next: NextFunction): Promise<void> => {
      const ipAddress = req.query.ipAddress as string | undefined;
      const useLiveData = req.query.live !== "false";

      if (!ipAddress) {
        res.status(400).json({ error: "Missing required query parameter: ipAddress" });
        return;
      }

      if (!useLiveData) {
        res.status(200).json({ ipAddress, data: nearestCultureStatic });
        return;
      }

      try {
        const response = await axios.get(
          `${BASE_URLS.skyscanner}/culture/nearestculture?ipAddress=${encodeURIComponent(ipAddress)}`,
          { headers: { "x-api-key": secrets.skyscannerApiKey } }
        );

        res.status(response.status).json(response.data);
        return;
      } catch (err: any) {
        const axiosErr = err as AxiosError;
        logApiError(err, req, "Skyscanner Nearest Culture Api error:");

        const status = axiosErr.response?.status || 500;
        const data = axiosErr.response?.data || { error: axiosErr.message || "Unknown error" };

        res.status(status).json(data);
        return;
      }
    }
  );
};

export default setupNearestCultureRoute;
