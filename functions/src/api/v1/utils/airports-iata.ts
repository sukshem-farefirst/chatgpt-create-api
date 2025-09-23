import { Router, Request, Response, NextFunction } from "express";
import fs from "fs";
import path from "path";
import validateApiKey from "../../../utils/validateApiKey";
import { RuntimeSecrets } from "../../../config/getRuntimeSecrets";

interface Airport {
  name: string;
  city: string;
  country: string;
  [key: string]: any; // In case there are extra fields
}

const airportsRoute = (router: Router, secrets: RuntimeSecrets): void => {
  const airportsDataPath = path.join(__dirname, "../../../data/airport/airport-details.json");
  const airports: Record<string, Airport> = JSON.parse(fs.readFileSync(airportsDataPath, "utf-8"));

  router.get(
    "/airports/by_iata/:iata",
    validateApiKey(secrets.internalProxyApiKey),
    (req: Request, res: Response, _next: NextFunction) => {
      const { iata } = req.params;

      try {
        const airport = airports[iata];

        if (airport) {
          res.status(200).json(airport);
        } else {
          res.status(404).json({
            message: `Can't find airport with code ${iata}`,
          });
        }
      } catch (error: any) {
        console.error("Error fetching airport:", error);
        res.status(500).json({
          message: "Internal server error while fetching airport",
        });
      }
    }
  );
};

export default airportsRoute;
