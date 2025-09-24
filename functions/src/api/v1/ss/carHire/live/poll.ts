import { Router, Request, Response, NextFunction } from "express";
import axios, { AxiosError } from "axios";
import validateApiKey from "../../../../../utils/validateApiKey";
import {BASE_URLS} from "../../../../../config/constants";
import logApiError from "../../../../../utils/logError";
import carHirePollStatic from "../../../../../data/ss/carHire/live/poll.json";
import { RuntimeSecrets } from "../../../../../config/getRuntimeSecrets";

const setupCarHirePollRoute = (
  router: Router,
  secrets: RuntimeSecrets
): void => {
  router.post(
    "/v1/carhire/live/search/poll/:poll",
    validateApiKey(secrets.internalProxyApiKey),
    async (req: Request, res: Response, next: NextFunction) => {
      const sessionToken = req.params.poll;
      const url = `${BASE_URLS.skyscannerV1}/carhire/live/search/poll/${sessionToken}`;
      const useLiveData = req.query.live !== "false";

      if (useLiveData) {
        try {
          const response = await axios.post(url, null, {
            headers: {
              "x-api-key": secrets.skyscannerApiKey,
            },
          });

          res.status(response.status).json(response.data);
        } catch (err: any) {
          const axiosErr = err as AxiosError;
          logApiError(err, req, "Skyscanner carhire live poll error:");

          const status = axiosErr.response?.status || 500;
          const data = axiosErr.response?.data || {
            error: axiosErr.message || "Unknown error",
          };

          res.status(status).json(data);
        }
      } else {
        res.status(200).json(carHirePollStatic);
      }
    }
  );
};

export default setupCarHirePollRoute;
