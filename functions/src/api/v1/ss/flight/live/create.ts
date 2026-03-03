import { Router, Request, Response } from "express";
import axios from "axios";
import validateApiKey from "../../../../../utils/validateApiKey";
import parseSafeJsonBody from "../../../../../utils/parseSafeJsonBody";
import { BASE_URLS, HEADERS } from "../../../../../config/constants";
import { RuntimeSecrets } from "../../../../../config/getRuntimeSecrets";
import { handleApiError } from "../../../../../utils/handleApiError";

let flightCreateStatic: Record<string, any> | null = null;
const setupFlightCreateRoute = (
  router: Router,
  secrets: RuntimeSecrets,
): void => {
  router.post(
    "/v3/flights/live/search/create",
    validateApiKey(secrets.internalProxyApiKey),
    async (req: Request, res: Response) => {
      const requestBody = parseSafeJsonBody(req.body);
      const useLiveData = req.query.live === "true";

      if (!secrets.skyscannerApiKey) {
        res.status(500).json({
          code: 500,
          message: "Missing Skyscanner API key in secrets",
        });
        return;
      }

      if (useLiveData) {
        try {
          const response = await axios.post(
            `${BASE_URLS.skyscanner}/flights/live/search/create`,
            requestBody,
            {
              headers: {
                [HEADERS.SKYSCANNER_API_KEY]: secrets.skyscannerApiKey,
              },
            },
          );
          const data = response.data;

          const itinerariesObj = data?.content?.results?.itineraries ?? {};

          const deeplinks: string[] = Object.values(itinerariesObj)
            .flatMap(
              (itinerary: any) =>
                itinerary?.pricingOptions?.flatMap((option: any) =>
                  option?.items?.map((item: any) => item?.deepLink),
                ) ?? [],
            )
            .filter(Boolean)
            .slice(0, 10);

          if (deeplinks.length > 0) {
            try {
              const shortenerResponse = await axios.post<{
                shortUrls: string[];
              }>("https://shortnerurl-5oz2r3w4ya-uc.a.run.app/shorten", {
                urls: deeplinks,
              });

              const shortenedLinks: string[] =
                shortenerResponse.data?.shortUrls ?? [];

              if (shortenedLinks.length === 0) {
                shortenedLinks.push(...deeplinks);
              }

              const linkMap = new Map<string, string>();
              deeplinks.forEach((original, i) => {
                if (shortenedLinks[i]) {
                  linkMap.set(original, shortenedLinks[i]);
                } else {
                  linkMap.set(original, original);
                }
              });

              Object.values(itinerariesObj).forEach((itinerary: any) => {
                itinerary?.pricingOptions?.forEach((option: any) => {
                  option?.items?.forEach((item: any) => {
                    if (item?.deepLink && linkMap.has(item.deepLink)) {
                      item.deepLink = linkMap.get(item.deepLink);
                    }
                  });
                });
              });
            } catch (error) {
              console.error("Error shortening links:", error);
            }
          } else {
            console.log("No deeplinks found to shorten.");
          }

          return res.status(response.status).json(data);
        } catch (err: unknown) {
          handleApiError(
            err,
            req,
            res,
            "Skyscanner flights live create error:",
          );
          return;
        }
      } else {
        try {
          if (!flightCreateStatic) {
            flightCreateStatic = require("../../../../../data/ss/flight/live/create.json");
          }
          res.status(200).json(flightCreateStatic);
          return;
        } catch (error) {
          res.status(500).json({
            code: 500,
            message: "Failed to load flight live create static data",
          });
          return;
        }
      }
    },
  );
};

export default setupFlightCreateRoute;
