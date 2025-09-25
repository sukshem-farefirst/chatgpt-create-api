import { Router, Request, Response } from "express";
import validateApiKey from "../../../utils/validateApiKey";
import parseSafeJsonBody from "../../../utils/parseSafeJsonBody";
import { db, FieldValue } from "../../../config/admin";
import { RuntimeSecrets } from "../../../config/getRuntimeSecrets";
import { handleApiError } from "../../../utils/handleApiError";

const COLLECTION_NAME = "marketing_data";

interface CreateUserRequestBody {
  provider: string;
  [key: string]: any;
}

const createUserRoute = (router: Router, secrets: RuntimeSecrets): void => {
  router.post(
    "/create/:categoryType",
    validateApiKey(secrets.internalProxyApiKey),
    async (req: Request, res: Response): Promise<void> => {
      try {
        const parsedBody = parseSafeJsonBody(req.body);

        if (!parsedBody || Object.keys(parsedBody).length === 0) {
          res.status(400).json({
            status: false,
            message: "Request body is empty",
          });
          return;
        }

        const requestBody = parsedBody as CreateUserRequestBody;

        if (!requestBody.provider) {
          res.status(400).json({
            status: false,
            message: "Provider field is missing",
          });
          return;
        }

        const category = req.params.categoryType;

        const docRef = db
          .collection(COLLECTION_NAME)
          .doc(category)
          .collection(requestBody.provider)
          .doc();

        const dataToStore = {
          ...requestBody,
          created_at: FieldValue.serverTimestamp(),
        };

        await docRef.set(dataToStore);

        res.status(200).json({
          status: true,
          message: `${category} data stored successfully`,
        });
        return;
      } catch (err: unknown) {
        handleApiError(err, req, res, "Failed to store marketing data:");
        return;
      }
    }
  );
};

export default createUserRoute;
