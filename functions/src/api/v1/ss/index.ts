import { Router } from "express";
import { RuntimeSecrets } from "../../../config/getRuntimeSecrets";

// Import all sub-routes
import setupFlightsRoute from "./autosuggest/flights";
import setupFlightCreateRoute from "./flight/live/create";

// Main router function
const registerSsRouter = (secrets: RuntimeSecrets): Router => {
  const router = Router();

  setupFlightsRoute(router, secrets);
  setupFlightCreateRoute(router, secrets);

  return router;
};

export default registerSsRouter;
