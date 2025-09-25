import { Router, Request, Response } from "express";
import axios from "axios";
import validateApiKey from "../../../utils/validateApiKey";
import { BASE_URLS, HEADERS } from "../../../config/constants";
import { RuntimeSecrets } from "../../../config/getRuntimeSecrets";
import { handleApiError } from "../../../utils/handleApiError";

const initAppRoute = (router: Router, secrets: RuntimeSecrets): void => {
  router.get(
    "/whereami/init",
    validateApiKey(secrets.internalProxyApiKey),
    async (req: Request, res: Response) => {
      if (!secrets.skyscannerApiKey) {
        res.status(500).json({
          code: 500,
          message: "Missing Skyscanner API key in secrets",
        });
        return;
      }

      try {
        const ipAddress = (req as any).clientIp || "122.167.166.18";
        const locale = (req.query.locale as string) || "en-GB";

        const [cultureRes, geoRes] = await Promise.all([
          axios.get(`${BASE_URLS.skyscanner}/culture/nearestculture`, {
            params: { ipAddress },
            headers: { [HEADERS.SKYSCANNER_API_KEY]: secrets.skyscannerApiKey },
          }),
          axios.post(
            `${BASE_URLS.skyscanner}/geo/hierarchy/flights/nearest`,
            { locator: { ipAddress }, locale },
            {
              headers: {
                [HEADERS.SKYSCANNER_API_KEY]: secrets.skyscannerApiKey,
              },
            }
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
        return;
      } catch (err: unknown) {
        handleApiError(err, req, res, "Merged API error:");
        return;
      }
    }
  );
};

export default initAppRoute;
