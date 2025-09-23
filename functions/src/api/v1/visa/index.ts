import { Router } from "express";
import setupiVisaDataRoute from "./iVisa";
import setupVisaBroDataRoute from "./visaBro";
import { RuntimeSecrets } from "../../../config/getRuntimeSecrets";

const registerVisaRoutes = (secrets: RuntimeSecrets): Router => {
  const router = Router();

  setupiVisaDataRoute(router, secrets);
  setupVisaBroDataRoute(router, secrets);

  return router;
};

export default registerVisaRoutes;
