import { Router, Request, Response } from "express";
import axios from "axios";
import validateApiKey from "../../../../utils/validateApiKey";
import { BASE_URLS, HEADERS } from "../../../../config/constants";
import { RuntimeSecrets } from "../../../../config/getRuntimeSecrets";
import { handleApiError } from "../../../../utils/handleApiError";

let nearestCultureStatic: Record<string, any> | null = null;

const setupNearestCultureRoute = (
  router: Router,
  secrets: RuntimeSecrets
): void => {
  router.get(
    "/v3/culture/nearestculture",
    validateApiKey(secrets.internalProxyApiKey),
    async (req: Request, res: Response): Promise<void> => {
      const ipAddress = req.query.ipAddress as string | undefined;
      const useLiveData = req.query.live === "true";

      if (!ipAddress) {
        res
          .status(400)
          .json({ error: "Missing required query parameter: ipAddress" });
        return;
      }

      if (!useLiveData) {
        try {
          if (!nearestCultureStatic) {
            nearestCultureStatic = require("../../../../data/ss/culture/nearestCulture.json");
          }
          res.status(200).json({ ipAddress, data: nearestCultureStatic });
          return;
        } catch (error) {
          res.status(500).json({
            code: 500,
            message: "Failed to load Nearest culture static data",
          });
          return;
        }
      }

      try {
        const response = await axios.get(
          `${
            BASE_URLS.skyscanner
          }/culture/nearestculture?ipAddress=${encodeURIComponent(ipAddress)}`,
          {
            headers: { [HEADERS.SKYSCANNER_API_KEY]: secrets.skyscannerApiKey },
          }
        );

        res.status(response.status).json(response.data);
        return;
      } catch (err: unknown) {
        handleApiError(err, req, res, "Skyscanner Nearest Culture Api error");
        return;
      }
    }
  );
};

export default setupNearestCultureRoute;
