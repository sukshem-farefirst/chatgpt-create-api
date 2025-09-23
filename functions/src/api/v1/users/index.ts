import { Router } from "express";
import deleteUserRoute from "./deleteUserDetails";
import { RuntimeSecrets } from "../../../config/getRuntimeSecrets";

const registerUserRouter = (secrets: RuntimeSecrets): Router => {
  const router = Router();

  // Register routes
  deleteUserRoute(router, secrets);

  return router;
};

export default registerUserRouter;
