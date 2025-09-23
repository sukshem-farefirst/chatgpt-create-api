import { Router } from "express";
import setupTpFlightCreateRoute from "./flight/create";
import setupTpFlightPollRoute from "./flight/poll";
import setupTpFlightBuyUrlRoute from "./flight/buyUrl";
import autocompleteRoute from "./flight/autoComplete";
import { RuntimeSecrets } from "../../../config/getRuntimeSecrets";

const registerTpRouter = (secrets: RuntimeSecrets): Router => {
  const router = Router();

  setupTpFlightCreateRoute(router, secrets);
  setupTpFlightPollRoute(router, secrets);
  setupTpFlightBuyUrlRoute(router, secrets);
  autocompleteRoute(router, secrets);

  return router;
};

export default registerTpRouter;
