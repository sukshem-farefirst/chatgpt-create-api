import { Router, Request, Response, NextFunction } from "express";
import axios, { AxiosError } from "axios";
import logApiError from "../../../utils/logError";
import validateApiKey from "../../../utils/validateApiKey";
import {BASE_URLS} from "../../../config/constants";
import { RuntimeSecrets } from "../../../config/getRuntimeSecrets";

const initAppRoute = (router: Router, secrets: RuntimeSecrets): void => {
  router.get(
    "/whereami/init",
    validateApiKey(secrets.internalProxyApiKey),
    async (req: Request, res: Response, _next: NextFunction) => {
      try {
        const ipAddress = (req as any).clientIp || "122.167.166.18"; // cast for middleware-provided clientIp
        const locale = (req.query.locale as string) || "en-GB";

        const [cultureRes, geoRes] = await Promise.all([
          axios.get(`${BASE_URLS.skyscanner}/culture/nearestculture`, {
            params: { ipAddress },
            headers: { "x-api-key": secrets.skyscannerApiKey },
          }),
          axios.post(
            `${BASE_URLS.skyscanner}/geo/hierarchy/flights/nearest`,
            { locator: { ipAddress }, locale },
            { headers: { "x-api-key": secrets.skyscannerApiKey } }
          ),
        ]);

        const culture = cultureRes.data ? { ...cultureRes.data } : {};
        const geo = geoRes.data ? { ...geoRes.data } : {};

        delete culture.status;
        delete geo.status;

        const mergedResponse = {
          status: "true",
          culture,
          geo,
        };

        return res.status(200).json(mergedResponse);
      } catch (err: any) {
        const axiosErr = err as AxiosError;
        logApiError(err, req, "Merged API error:");

        const statusCode = axiosErr.response?.status || 500;
        const message = axiosErr.response?.data || axiosErr.message || "Unknown error";

        return res.status(statusCode).json({ error: message });
      }
    }
  );
};

export default initAppRoute;
