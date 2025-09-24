import { Router, Request, Response } from "express";
import validateApiKey from "../../../utils/validateApiKey";
import parseSafeJsonBody from "../../../utils/parseSafeJsonBody";
import { db, FieldValue } from "../../../config/admin";
import { RuntimeSecrets } from "../../../config/getRuntimeSecrets";

const COLLECTION_NAME = "marketing_data";
interface CreateUserRequestBody {
  provider: string;
  [key: string]: any;
}

const createUserRoute = (router: Router, secrets: RuntimeSecrets): void => {
  router.post(
    "/create/:categoryType",
    validateApiKey(secrets.internalProxyApiKey),
    async (req: Request, res: Response) => {
      const parsedBody = parseSafeJsonBody(req.body);

      // Check for null or empty object
      if (!parsedBody || Object.keys(parsedBody).length === 0) {
        return res
          .status(400)
          .json({ status: false, message: "Request body is empty" });
      }

      // Narrow type to CreateUserRequestBody
      const requestBody = parsedBody as CreateUserRequestBody;

      // Validate required field
      if (!requestBody.provider) {
        return res
          .status(400)
          .json({ status: false, message: "Provider field is missing" });
      }

      const category = req.params.categoryType;

      try {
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

        return res
          .status(200)
          .json({
            status: true,
            message: `${category} data stored successfully`,
          });
      } catch (error: any) {
        return res
          .status(500)
          .json({
            status: false,
            message: "Internal server error",
            error: error.message,
          });
      }
    }
  );
};

export default createUserRoute;
