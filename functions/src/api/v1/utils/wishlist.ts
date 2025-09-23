import { Router, Request, Response, NextFunction } from "express";
import validateApiKey from "../../../utils/validateApiKey";
import logApiError from "../../../utils/logError";
import parseSafeJsonBody from "../../../utils/parseSafeJsonBody";
import { db } from "../../../config/admin";
import { RuntimeSecrets } from "../../../config/getRuntimeSecrets";

interface WishListItem {
  [key: string]: any; // refine if you know exact fields
}

const addWishListItemRoute = (router: Router, secrets: RuntimeSecrets): void => {
  router.post(
    "/wishlist",
    validateApiKey(secrets.internalProxyApiKey),
    async (req: Request, res: Response, _next: NextFunction) => {
      const requestBody = parseSafeJsonBody(req.body) as WishListItem | null;

      if (!requestBody) {
        return res.status(400).json({
          status: false,
          message: "Request body is empty",
        });
      }

      try {
        await db
          .collection("utils")
          .doc("data")
          .collection("wishListItems")
          .add({
            ...requestBody,
            created_at: new Date(),
          });

        return res.status(200).json({
          status: true,
          message: "Wish List data stored successfully",
        });
      } catch (err: any) {
        logApiError(err, req, "Wish List data store error:");

        const status = err?.response?.status || 500;
        const errorData = err?.response?.data || { error: err.message || "Unknown error" };

        return res.status(status).json(errorData);
      }
    }
  );
};

export default addWishListItemRoute;
