import { Router, Request, Response } from "express";
import axios from "axios";
import validateApiKey from "../../../utils/validateApiKey";
import { RuntimeSecrets } from "../../../config/getRuntimeSecrets";
import { handleApiError } from "../../../utils/handleApiError";
export interface CurrencyRates {
  [currencyCode: string]: number;
}

interface CacheData<T> {
  data: T;
  timestamp: number;
}

class SimpleCache<T> {
  private cache: CacheData<T> | null = null;
  private readonly duration: number;

  constructor(durationMs: number) {
    this.duration = durationMs;
  }

  get(): T | null {
    if (this.cache && Date.now() - this.cache.timestamp < this.duration) {
      console.log("Returning cached data");
      return this.cache.data;
    }
    return null;
  }

  set(data: T): void {
    this.cache = {
      data,
      timestamp: Date.now(),
    };
  }
}

// const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours
const CACHE_DURATION = 10 * 60 * 1000; // 24 hours
const currencyCache = new SimpleCache<CurrencyRates>(CACHE_DURATION);

const currencyConversionRoute = (
  router: Router,
  secrets: RuntimeSecrets
): void => {
  router.get(
    "/currency",
    validateApiKey(secrets.internalProxyApiKey),
    async (req: Request, res: Response) => {
      try {
        // Try returning cached data
        const cached = currencyCache.get();
        if (cached) {
          res.status(200).json(cached);
          return;
        }

        // Fetch from Aviasales if cache empty/expired
        console.log("Fetching new currency data from Aviasales...");
        const response = await axios.get<CurrencyRates>(
          "https://yasen.aviasales.com/adaptors/currency.json"
        );

        // Cache and return response
        currencyCache.set(response.data);
        res.status(200).json(response.data);
        return;
      } catch (err: unknown) {
        handleApiError(err, req, res, "Aviasales currency API error:");
        return;
      }
    }
  );
};

export default currencyConversionRoute;
