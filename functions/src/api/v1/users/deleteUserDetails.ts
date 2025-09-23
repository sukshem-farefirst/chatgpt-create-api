import { Router, Request, Response, NextFunction } from "express";
import validateApiKey from "../../../utils/validateApiKey";
import logApiError from "../../../utils/logError";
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
    async (req: Request, res: Response, _next: NextFunction) => {
      const parsedBody = parseSafeJsonBody(req.body);

      // Check for null before assigning
      if (!parsedBody) {
        return res.status(400).json({ status: false, message: "Request body is empty or invalid JSON" });
      }

      const requestBody: UserRequestBody = parsedBody as UserRequestBody;
      const { user } = requestBody;

      // Validate user input
      if (!user?.email || !user?.user_token) {
        return res.status(400).json({
          status: false,
          message: "Missing user email or user_token in request body",
        });
      }

      try {
        // Verify Firebase ID token
        const decodedToken = await admin.auth().verifyIdToken(user.user_token);

        if (decodedToken.email !== user.email) {
          return res.status(403).json({
            status: false,
            message: "Token email does not match provided email",
          });
        }

        // Store user deletion data
        await db
          .collection("users")
          .doc("userDetails")
          .collection("delete_accounts")
          .add({
            ...requestBody,
            created_at: new Date(),
          });

        return res.status(200).json({
          status: true,
          message: "Delete Account user details stored successfully",
        });
      } catch (err: any) {
        logApiError(err, req, "Storing delete account user error:");
        const status = err?.response?.status || 500;
        const errorData = err?.response?.data || { error: err.message || "Unknown error" };
        return res.status(status).json(errorData);
      }
    }
  );
};

export default deleteUserRoute;
