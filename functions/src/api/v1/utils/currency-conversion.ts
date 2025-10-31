import { Router, Request, Response } from "express";
import axios from "axios";
import validateApiKey from "../../../utils/validateApiKey";
import { RuntimeSecrets } from "../../../config/getRuntimeSecrets";
import { handleApiError } from "../../../utils/handleApiError";
interface CacheData {
  data: any;
  timestamp: number;
}

let cachedCurrency: CacheData | null = null;
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours in ms

const currencyConversionRoute = (
  router: Router,
  secrets: RuntimeSecrets
): void => {
  router.get(
    "/currency",
    validateApiKey(secrets.internalProxyApiKey),
    async (req: Request, res: Response) => {
      try {
        // 1. Check cache validity
        const now = Date.now();
        if (cachedCurrency && now - cachedCurrency.timestamp < CACHE_DURATION) {
          console.log("Returning cached currency data");
          res.status(200).json(cachedCurrency.data);
          return;
        }

        // 2. Fetch new data
        console.log("Fetching new currency data from Aviasales");
        const response = await axios.get(
          "https://yasen.aviasales.com/adaptors/currency.json"
        );

        // 3. Cache it
        cachedCurrency = {
          data: response.data,
          timestamp: now,
        };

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
