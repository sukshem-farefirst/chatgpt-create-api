import { Router, Request, Response, NextFunction } from "express";
import axios, { AxiosError } from "axios";
import logApiError from "../../../../utils/logError";
import validateApiKey from "../../../../utils/validateApiKey";
import { RuntimeSecrets } from "../../../../config/getRuntimeSecrets";

const autocompleteRoute = (router: Router, secrets: RuntimeSecrets): void => {
  router.get(
    "/v1/autocomplete",
    validateApiKey(secrets.internalProxyApiKey),
    async (req: Request, res: Response, _next: NextFunction) => {
      try {
        const { term, locale, types = [], max } = req.query;

        const response = await axios.get("https://autocomplete.travelpayouts.com/places2", {
          params: {
            term,
            locale,
            "types[]": types,
            max,
          },
        });

        return res.status(response.status).json(response.data);
      } catch (err: any) {
        const axiosErr = err as AxiosError;
        logApiError(err, req, "Travelpayouts autocomplete API error:");

        const statusCode = axiosErr.response?.status || 500;
        const message =
          axiosErr.response?.data || axiosErr.message || "Unknown error";

        return res.status(statusCode).json({ error: message });
      }
    }
  );
};

export default autocompleteRoute;
