import { Router, Request, Response, NextFunction } from "express";
import fs from "fs";
import path from "path";
import validateApiKey from "../../../utils/validateApiKey";
import { RuntimeSecrets } from "../../../config/getRuntimeSecrets";

interface Airport {
  name: string;
  city: string;
  country: string;
  [key: string]: any;
}

// Load airport data once at startup
const airportsDataPath = path.join(
  __dirname,
  "../../../data/airport/airport-details.json"
);

let airportsCache: Record<string, Airport> = {};

try {
  const fileContent = fs.readFileSync(airportsDataPath, "utf-8");
  airportsCache = JSON.parse(fileContent) as Record<string, Airport>;
} catch (err) {
  console.error("Failed to load airport data at startup:", err);
}

const airportsRoute = (router: Router, secrets: RuntimeSecrets): void => {
  router.get(
    "/airports/by_iata/:iata",
    validateApiKey(secrets.internalProxyApiKey),
    (req: Request, res: Response, _next: NextFunction): void => {
      const { iata } = req.params;
      const airport = airportsCache[iata.toUpperCase()];

      if (airport) {
        res.status(200).json(airport);
        return;
      } else {
        res.status(404).json({
          message: `Cannot find airport with IATA code "${iata}"`,
        });
        return;
      }
    }
  );
};

export default airportsRoute;