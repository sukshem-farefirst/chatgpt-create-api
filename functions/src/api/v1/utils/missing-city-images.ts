import { Router, Request, Response } from "express";
import validateApiKey from "../../../utils/validateApiKey";
import parseSafeJsonBody from "../../../utils/parseSafeJsonBody";
import { db } from "../../../config/admin";
import { RuntimeSecrets } from "../../../config/getRuntimeSecrets";
import { handleApiError } from "../../../utils/handleApiError";

const missingCityImageRoute = (
  router: Router,
  secrets: RuntimeSecrets
): void => {
  router.post(
    "/missing-city-image",
    validateApiKey(secrets.internalProxyApiKey),
    async (req: Request, res: Response) => {
      try {
        const requestBody = parseSafeJsonBody(req.body);

        if (!requestBody || Object.keys(requestBody).length === 0) {
          return res.status(400).json({
            status: false,
            message: "Request body is empty or invalid",
          });
        }

        await db
          .collection("utils")
          .doc("data")
          .collection("missingCityImages")
          .add({
            ...requestBody,
            created_at: new Date(),
          });

        return res.status(200).json({
          status: true,
          message: "Missing city images details stored successfully",
        });
      } catch (err: unknown) {
        return handleApiError(
          err,
          req,
          res,
          "Storing missing city image error:"
        );
      }
    }
  );
};

export default missingCityImageRoute;
