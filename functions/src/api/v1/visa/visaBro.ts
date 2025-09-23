import { Router, Request, Response, NextFunction } from "express";
import path from "path";
import fs from "fs/promises";
import validateApiKey from "../../../utils/validateApiKey";
import { RuntimeSecrets } from "../../../config/getRuntimeSecrets";

const setupVisaBroDataRoute = (router: Router, secrets: RuntimeSecrets): void => {
  router.get(
    "/visa-bro/:field",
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
          "visaBro",
          `${field}.json`
        );

        try {
          const data = await fs.readFile(filePath, "utf-8");
          const jsonResponse = JSON.parse(data);
          return res.status(200).json(jsonResponse);
        } catch (fileError: any) {
          console.error("File not found error:", fileError.message);
          return res.status(404).json({ error: "File not found or invalid" });
        }
      } catch (serverError) {
        console.error("Server error:", serverError);
        return res.status(500).json({ error: "Internal Server Error" });
      }
    }
  );
};

export default setupVisaBroDataRoute;
