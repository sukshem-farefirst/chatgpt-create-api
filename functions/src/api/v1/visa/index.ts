import { Router } from "express";
import setupiVisaDataRoute from "./iVisa";
import setupVisaBroDataRoute from "./visaBro";
import visaEnquiryRoute from "./enquiry";
import { RuntimeSecrets } from "../../../config/getRuntimeSecrets";

const registerVisaRoutes = (secrets: RuntimeSecrets): Router => {
  const router = Router();

  setupiVisaDataRoute(router, secrets);
  setupVisaBroDataRoute(router, secrets);
  visaEnquiryRoute(router, secrets);

  return router;
};

export default registerVisaRoutes;
