import { Router, Request, Response, NextFunction } from "express";
import axios, { AxiosError } from "axios";
import validateApiKey from "../../../../../utils/validateApiKey";
import {BASE_URLS} from "../../../../../config/constants";
import logApiError from "../../../../../utils/logError";
import flightPollStatic from "../../../../../data/ss/flight/itineraryRefresh/poll.json";
import { RuntimeSecrets } from "../../../../../config/getRuntimeSecrets";

const setupRefreshPollRoute = (router: Router, secrets: RuntimeSecrets): void => {
  router.get(
    "/v3/flights/live/itineraryrefresh/poll/:poll",
    validateApiKey(secrets.internalProxyApiKey),
    async (req: Request, res: Response, _next: NextFunction) => {
      const token = req.params.poll;
      const url = `${BASE_URLS.skyscanner}/flights/live/itineraryrefresh/poll/${token}`;
      const useLiveData = req.query.live !== "false";

      if (useLiveData) {
        try {
          const response = await axios.get(url, {
            headers: {
              "x-api-key": secrets.skyscannerApiKey,
            },
          });

          return res.status(response.status).json(response.data); // <-- add return
        } catch (err: any) {
          const axiosErr = err as AxiosError;
          logApiError(err, req, "Skyscanner itineraryrefresh poll error:");

          const status = axiosErr.response?.status || 500;
          const data =
            axiosErr.response?.data || { error: axiosErr.message || "Unknown error" };

          return res.status(status).json(data); // <-- add return
        }
      } else {
        return res.status(200).json(flightPollStatic);
      }
    }
  );
};

export default setupRefreshPollRoute;
