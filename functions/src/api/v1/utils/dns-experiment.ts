import { Router, Request, Response } from "express";
import validateApiKey from "../../../utils/validateApiKey";
import parseSafeJsonBody from "../../../utils/parseSafeJsonBody";
// import { db, FieldValue } from "../../../config/admin";
import { db } from "../../../config/admin";
import { RuntimeSecrets } from "../../../config/getRuntimeSecrets";
import { handleApiError } from "../../../utils/handleApiError";

const COLLECTION_NAME = "dns-experiment";

const createUserRoute = (router: Router, secrets: RuntimeSecrets): void => {
  router.post(
    "/experiment/:id",
    validateApiKey(secrets.internalProxyApiKey),
    async (req: Request, res: Response): Promise<void> => {
      const id = req.params.id?.trim();

      if (!id) {
        res.status(400).json({
          status: false,
          message: "Missing or invalid 'id' parameter",
        });
        return;
      }

      try {
        const parsedBody = parseSafeJsonBody(req.body);

        if (!parsedBody || Object.keys(parsedBody).length === 0) {
          res.status(400).json({
            status: false,
            message: "Request body is empty",
          });
          return;
        }

        const docRef = db
          .collection(COLLECTION_NAME)
          .doc("dns")
          .collection(id)
          .doc();
        const dataToStore = {
          ...parsedBody,
          // created_at: FieldValue.serverTimestamp(),
        };

        await docRef.set(dataToStore, { merge: true });

        res.status(200).json({
          status: true,
          message: `DNS experiment data stored successfully for ID: ${id}`,
          id: docRef.id,
        });
      } catch (error) {
        const err = error instanceof Error ? error : new Error(String(error));
        handleApiError(err, req, res, "Failed to store DNS experiment data:");
      }
    }
  );
};

export default createUserRoute;
