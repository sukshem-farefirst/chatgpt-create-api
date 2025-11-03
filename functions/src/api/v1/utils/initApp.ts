import { Router, Request, Response } from "express";
import axios from "axios";
import validateApiKey from "../../../utils/validateApiKey";
import { BASE_URLS, HEADERS } from "../../../config/constants";
import { RuntimeSecrets } from "../../../config/getRuntimeSecrets";
import { handleApiError } from "../../../utils/handleApiError";

/**
 * Extracts the client's IP address from request headers.
 * Supports Fastly, Firebase/Google, and standard proxy headers.
 * When you run local it will fallback to default, in cloud only it works.
 */

function getClientIp(req: Request): string {
  // 1. Fastly-specific header
  const fastlyIp = req.headers["fastly-client-ip"];
  if (typeof fastlyIp === "string") return fastlyIp;

  // 2. Standard proxy header
  const forwardedFor = req.headers["x-forwarded-for"];
  if (typeof forwardedFor === "string")
    return forwardedFor.split(",")[0].trim();
  if (Array.isArray(forwardedFor)) return forwardedFor[0];

  // 3. Firebase / Google proxy header
  const realIp = req.headers["x-real-ip"];
  if (typeof realIp === "string") return realIp;

  // 4. Express fallback
  return req.ip || "122.167.166.18";
}

const initAppRoute = (router: Router, secrets: RuntimeSecrets): void => {
  router.get(
    "/whereami/init",
    validateApiKey(secrets.internalProxyApiKey),
    async (req: Request, res: Response) => {
      if (!secrets.skyscannerApiKey) {
        return res.status(500).json({
          code: 500,
          message: "Missing Skyscanner API key in secrets",
        });
      }

      try {
        const ipAddress = getClientIp(req);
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
