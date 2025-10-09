import { Router, Request, Response, NextFunction } from "express";
import fs from "fs";
import path from "path";
import validateApiKey from "../../../utils/validateApiKey";
import { RuntimeSecrets } from "../../../config/getRuntimeSecrets";

interface Airport {
  entityId:number;
  name: string;
  iata:string
  [key: string]: any;
}

// Load airport data once at startup
const airportsDataPath = path.join(
  __dirname,
  "../../../data/airport/airport-entityId-details.json"
);

let airportsCache: Record<string, Airport> = {};

try {
  const fileContent = fs.readFileSync(airportsDataPath, "utf-8");
  airportsCache = JSON.parse(fileContent) as Record<string, Airport>;
} catch (err) {
  console.error("Failed to load airport data at startup:", err);
}

const entityIdRoute = (router: Router, secrets: RuntimeSecrets): void => {
  router.get(
    "/airports/by_entityId/:entityId",
    validateApiKey(secrets.internalProxyApiKey),
    (req: Request, res: Response, _next: NextFunction): void => {
      const { entityId } = req.params;
      const airport = airportsCache[entityId];

      if (airport) {
        res.status(200).json(airport);
        return;
      } else {
        res.status(404).json({
          message: `Cannot find entityId "${entityId}"`,
        });
        return;
      }
    }
  );
};

export default entityIdRoute;