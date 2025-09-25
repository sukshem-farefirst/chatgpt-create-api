import { Router, Request, Response } from "express";
import axios from "axios";
import validateApiKey from "../../../utils/validateApiKey";
import { RuntimeSecrets } from "../../../config/getRuntimeSecrets";
import { handleApiError } from "../../../utils/handleApiError";

const currencyConversionRoute = (
  router: Router,
  secrets: RuntimeSecrets
): void => {
  router.get(
    "/currency",
    validateApiKey(secrets.internalProxyApiKey),
    async (req: Request, res: Response) => {
      try {
        const response = await axios.get(
          "https://yasen.aviasales.com/adaptors/currency.json"
        );
        res.status(response.status).json(response.data);
        return;
      } catch (err: unknown) {
        handleApiError(err, req, res, "Aviasales currency API error:");
        return;
      }
    }
  );
};

export default currencyConversionRoute;