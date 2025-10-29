import { Router, Request, Response } from "express";
import validateApiKey from "../../../utils/validateApiKey";
import { handleApiError } from "../../../utils/handleApiError";
import parseSafeJsonBody from "../../../utils/parseSafeJsonBody";
import { admin, db } from "../../../config/admin";
import { RuntimeSecrets } from "../../../config/getRuntimeSecrets";

interface UserRequestBody {
  user: {
    email: string;
    user_token: string;
  };
  [key: string]: any;
}

const deleteUserRoute = (router: Router, secrets: RuntimeSecrets): void => {
  router.post(
    "/delete-account",
    validateApiKey(secrets.internalProxyApiKey),
    async (req: Request, res: Response): Promise<void> => {
      try {
        const parsedBody = parseSafeJsonBody(req.body);

        if (!parsedBody) {
          res.status(400).json({
            status: false,
            message: "Request body is empty or invalid JSON",
          });
          return;
        }

        const requestBody = parsedBody as UserRequestBody;
        const { user } = requestBody;

        if (!user?.user_token) {
          res.status(400).json({
            status: false,
            message: "Missing user_token in request body",
          });
          return;
        }

        const decodedToken = await admin.auth().verifyIdToken(user.user_token);

        if (decodedToken.email !== user.email) {
          res.status(200).json({
            // Fix this 200  response issue sending becuase to facebook
            status: true,
            message: "Token email does not match provided email",
          });
          return;
        }

        await db
          .collection("users")
          .doc("userDetails")
          .collection("delete_accounts")
          .add({
            ...requestBody,
            created_at: new Date(),
          });

        res.status(200).json({
          status: true,
          message: "Delete account request stored successfully",
        });
        return;
      } catch (err: unknown) {
        handleApiError(err, req, res, "Delete account user error:");
        return;
      }
    }
  );
};

export default deleteUserRoute;