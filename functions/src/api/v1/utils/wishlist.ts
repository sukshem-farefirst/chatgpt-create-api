import { Router, Request, Response } from "express";
import validateApiKey from "../../../utils/validateApiKey";
import parseSafeJsonBody from "../../../utils/parseSafeJsonBody";
import { db } from "../../../config/admin";
import { RuntimeSecrets } from "../../../config/getRuntimeSecrets";
import { handleApiError } from "../../../utils/handleApiError";

interface WishListItem {
  [key: string]: any;
}

const addWishListItemRoute = (router: Router, secrets: RuntimeSecrets): void => {
  router.post(
    "/wishlist",
    validateApiKey(secrets.internalProxyApiKey),
    async (req: Request, res: Response) => {
      try {
        const requestBody = parseSafeJsonBody(req.body) as WishListItem | null;

        if (!requestBody) {
          return res.status(400).json({
            status: false,
            message: "Request body is empty",
          });
        }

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
      } catch (err: unknown) {
        return handleApiError(err, req, res, "Wish List data store error:");
      }
    }
  );
};

export default addWishListItemRoute;
