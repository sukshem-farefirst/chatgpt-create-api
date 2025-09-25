import { Router, Request, Response } from "express";
import axios from "axios";
import validateApiKey from "../../../../../utils/validateApiKey";
import {BASE_URLS, HEADERS} from "../../../../../config/constants";
import { RuntimeSecrets } from "../../../../../config/getRuntimeSecrets";
import { handleApiError } from "../../../../../utils/handleApiError";

let flightPollStatic:  Record<string, any> | null = null;
const setupFlightPollRoute = (router: Router, secrets: RuntimeSecrets): void => {
  router.post(
    "/v3/flights/live/search/poll/:poll",
    validateApiKey(secrets.internalProxyApiKey),
    async (req: Request, res: Response ) => {
      const token = req.params.poll;
      const url = `${BASE_URLS.skyscanner}/flights/live/search/poll/${token}`;
      const useLiveData = req.query.live === "true";

      if (useLiveData) {
        try {
          const response = await axios.post(url, null, {
            headers: {
              [HEADERS.SKYSCANNER_API_KEY]: secrets.skyscannerApiKey,
            },
          });

           res.status(response.status).json(response.data);
       } catch (err: unknown) {
                handleApiError(
                  err,
                  req,
                  res,
                  "Skyscanner flights live poll error:"
                );
              }
            } else {
              try {
                if (!flightPollStatic) {
                  flightPollStatic = require("../../../../../data/ss/flight/live/poll.json");
                }
                res.status(200).json(flightPollStatic);
              } catch (error) {
                res.status(500).json({
                  code: 500,
                  message: "Failed to load car-autosuggest static data",
                });
              }
              }
            }
  );
};

export default setupFlightPollRoute;
