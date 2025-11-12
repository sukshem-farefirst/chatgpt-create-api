import { Router, Request, Response } from "express";
import { bucket } from "../../../config/admin";
import { cityData } from "../../../data/cityData";
import validateApiKey from "../../../utils/validateApiKey";
import { RuntimeSecrets } from "../../../config/getRuntimeSecrets";

interface QueryParams {
  iata?: string;
  city?: string;
  country?: string;
}

const sendImage = async (res: Response, path: string): Promise<boolean> => {
  const file = bucket.file(path);
  const [exists] = await file.exists();

  if (!exists) return false;

  console.log(`Serving image: ${path}`);
  res.set("Content-Type", "image/png");

  const stream = file.createReadStream();
  stream.on("error", (err) => {
    console.error(`Error streaming image (${path}):`, err.message);
    if (!res.headersSent)
      res.status(500).json({ error: "Error reading image" });
  });
  stream.pipe(res);
  return true;
};

const cityImageRoute = (router: Router, secrets: RuntimeSecrets): void => {
  router.get(
    "/city/images",
    validateApiKey(secrets.internalProxyApiKey),
    async (req: Request, res: Response): Promise<void> => {
      try {
        const { iata = "", city = "", country = "" } = req.query as QueryParams;

        const queryIata = iata.trim().toLowerCase();
        const queryCity = city.trim().toLowerCase();
        const queryCountry = country.trim().toUpperCase();

        if (!queryIata && !queryCity && !queryCountry) {
          res.status(400).json({
            error: "Please provide city, iata, or country as query parameters",
          });
          return;
        }

        const record = cityData.find(
          (item) =>
            item.city.toLowerCase() === queryCity ||
            item.iata.toLowerCase() === queryIata
        );

        if (record) {
          const cityImagePath = `city_images/${record.iata.toUpperCase()}/One.png`;
          if (await sendImage(res, cityImagePath)) return;

          const countryImagePath = `country_images/${record.country.toUpperCase()}/One.png`;
          if (await sendImage(res, countryImagePath)) return;
        }

        if (queryCountry) {
          const directCountryPath = `country_images/${queryCountry}/One.png`;
          if (await sendImage(res, directCountryPath)) return;
        }

        console.warn("No image found for:", { iata, city, country });
        res.status(404).json({
          error: "Image not found for given city, IATA, or country",
        });
      } catch (err) {
        console.error("Error in /city/images route:", err);
        res.status(500).json({ error: "Internal Server Error" });
      }
    }
  );
};

export default cityImageRoute;
