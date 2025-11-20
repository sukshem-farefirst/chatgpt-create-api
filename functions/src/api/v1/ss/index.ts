import { Router } from "express";
import { RuntimeSecrets } from "../../../config/getRuntimeSecrets";

// Import all sub-routes
import setupCarHireRoute from "./autosuggest/carHire";
import setupHotelsRoute from "./autosuggest/hotes";
import setupFlightsRoute from "./autosuggest/flights";
import setupFlightCreateRoute from "./flight/live/create";
import setupFlightPollRoute from "./flight/live/poll";
import setupFlightIndicativeRoute from "./flight/indicative/indicativePrice";
import setupMarketsRoute from "./culture/markets";
import setupLocalesRoute from "./culture/locales";
import setupCurrenciesRoute from "./culture/currencies";
import setupNearestCultureRoute from "./culture/nearestCulture";
import setupFlightNearestRoute from "./geo/flightsNearest";
import setupRefreshCreateRoute from "./flight/itineraryRefresh/create";
import setupRefreshPollRoute from "./flight/itineraryRefresh/poll";
import setupCarHireCreateRoute from "./carHire/live/create";
import setupCarHirePollRoute from "./carHire/live/poll";
import setupHotelCreateRoute from "./hotel/live/create";
import setupHotelPollRoute from "./hotel/live/poll";
import setupHotelContentRoute from "./hotel/content/content"

// Main router function
const registerSsRouter = (secrets: RuntimeSecrets): Router => {
  const router = Router();

  setupCarHireRoute(router, secrets);
  setupFlightsRoute(router, secrets);
  setupHotelsRoute(router, secrets);
  setupFlightCreateRoute(router, secrets);
  setupFlightPollRoute(router, secrets);
  setupFlightIndicativeRoute(router, secrets);
  setupMarketsRoute(router, secrets);
  setupLocalesRoute(router, secrets);
  setupCurrenciesRoute(router, secrets);
  setupNearestCultureRoute(router, secrets);
  setupFlightNearestRoute(router, secrets);
  setupRefreshCreateRoute(router, secrets);
  setupRefreshPollRoute(router, secrets);
  setupCarHireCreateRoute(router, secrets);
  setupCarHirePollRoute(router, secrets);
  setupHotelCreateRoute(router,secrets);
  setupHotelPollRoute(router,secrets);
  setupHotelContentRoute(router,secrets)

  return router;
};

export default registerSsRouter;