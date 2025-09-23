import { Router, Request, Response, NextFunction } from "express";
import axios, { AxiosError } from "axios";
import logApiError from "../../../utils/logError";
import validateApiKey from "../../../utils/validateApiKey";
import { RuntimeSecrets } from "../../../config/getRuntimeSecrets";

const currencyConversionRoute = (router: Router, secrets: RuntimeSecrets): void => {
  router.get(
    "/currency",
    validateApiKey(secrets.internalProxyApiKey),
    async (req: Request, res: Response, _next: NextFunction) => {
      try {
        const response = await axios.get("https://yasen.aviasales.com/adaptors/currency.json");

        return res.status(response.status).json(response.data);
      } catch (err: any) {
        const axiosErr = err as AxiosError;
        logApiError(err, req, "Aviasales currency api error:");

        const statusCode = axiosErr.response?.status || 500;
        const message = axiosErr.response?.data || axiosErr.message || "Unknown error";

        return res.status(statusCode).json({ error: message });
      }
    }
  );
};

export default currencyConversionRoute;
