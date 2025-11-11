import { Router, Request, Response, NextFunction } from "express";
import path from "path";
import fs from "fs/promises";
import validateApiKey from "../../../utils/validateApiKey";
import { RuntimeSecrets } from "../../../config/getRuntimeSecrets";
import { handleApiError } from "../../../utils/handleApiError";

const setupiVisaDataRoute = (router: Router, secrets: RuntimeSecrets): void => {
  router.get(
    "/i-visa/:field",
    validateApiKey(secrets.internalProxyApiKey),
    async (req: Request, res: Response, _next: NextFunction) => {
      try {
        const { field } = req.params;
        const filePath = path.join(
          __dirname,
          "..",
          "..",
          "..",
          "data",
          "visa",
          "iVisa",
          `${field}.json`
        );

        try {
          const data = await fs.readFile(filePath, "utf-8");
          const jsonResponse = JSON.parse(data);
          return res.status(200).json(jsonResponse);
        } catch (fileError: any) {
          console.error("File read/parse error:", fileError.message);
          return res.status(404).json({ error: "File not found or invalid" });
        }
      } catch (err: unknown) {
        return handleApiError(err, req, res, "Fetching iVisa data failed:");
      }
    }
  );
  router.get(
    "/i-visa",
    validateApiKey(secrets.internalProxyApiKey),
    async (req: Request, res: Response, _next: NextFunction) => {
      try {
        const filePath = path.join(
          __dirname,
          "..",
          "..",
          "..",
          "data",
          "visa",
          "iVisa",
          `iVisa.json`
        );

        try {
          const data = await fs.readFile(filePath, "utf-8");
          const jsonResponse = JSON.parse(data);
          return res.status(200).json(jsonResponse);
        } catch (fileError: any) {
          console.error("File read/parse error:", fileError.message);
          return res.status(404).json({ error: "File not found or invalid" });
        }
      } catch (err: unknown) {
        return handleApiError(err, req, res, "Fetching iVisa data failed:");
      }
    }
  );
};

export default setupiVisaDataRoute;
