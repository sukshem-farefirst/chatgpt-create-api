import { Router } from "express";
import createUserRoute from "./createData";
import { RuntimeSecrets } from "../../../config/getRuntimeSecrets";

const registerMarketingUserRouter = (secrets: RuntimeSecrets): Router => {
  const router = Router();
  createUserRoute(router, secrets);
  return router;
};

export default registerMarketingUserRouter;
