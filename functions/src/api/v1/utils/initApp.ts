import { Router, Request, Response } from "express";
import axios from "axios";
import validateApiKey from "../../../utils/validateApiKey";
import { BASE_URLS } from "../../../config/constants";
import { RuntimeSecrets } from "../../../config/getRuntimeSecrets";
import { handleApiError } from "../../../utils/handleApiError";

const initAppRoute = (router: Router, secrets: RuntimeSecrets): void => {
  router.get(
    "/whereami/init",
    validateApiKey(secrets.internalProxyApiKey),
    async (req: Request, res: Response) => {
      try {
        const ipAddress = (req as any).clientIp || "122.167.166.18"; // fallback IP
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

        res.status(200).json(mergedResponse);
      } catch (err: unknown) {
        handleApiError(err, req, res, "Merged API error:");
      }
    }
  );
};

export default initAppRoute;
