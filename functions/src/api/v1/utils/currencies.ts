import { Router, Request, Response, NextFunction } from "express";
import path from "path";
import fs from "fs/promises";
import { handleApiError } from "../../../utils/handleApiError";

const setupCurrencyDataRoute = (router: Router): void => {
  router.get(
    "/globalizations/currencies",
    async (req: Request, res: Response, _next: NextFunction) => {
      try {
        const filePath = path.join(
          __dirname,
          "..",
          "..",
          "..",
          "data",
          "region-currency",
          `currency.json`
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
        return handleApiError(err, req, res, "Fetching Currency data failed:");
      }
    }
  );
};

export default setupCurrencyDataRoute;
