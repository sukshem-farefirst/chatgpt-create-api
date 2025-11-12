import { Router } from "express";
import missingCityImageRoute from "./missing-city-images";
import addWishListItemRoute from "./wishlist";
import countryImageRoute from "./country-images";
import currencyConversionRoute from "./currency-conversion";
import initAppRoute from "./initApp";
import airportsRoute from "./airports-iata";
import entityIdRoute from "./airports-entity";
import { RuntimeSecrets } from "../../../config/getRuntimeSecrets";
import cityImageRoute from "./city-images";
import createUserRoute from "./dns-experiment"; //chenage

const registerUtilsRouter = (secrets: RuntimeSecrets) => {
  const router = Router();

  missingCityImageRoute(router, secrets);
  addWishListItemRoute(router, secrets);
  countryImageRoute(router);
  initAppRoute(router, secrets);
  currencyConversionRoute(router, secrets);
  airportsRoute(router, secrets);
  entityIdRoute(router, secrets);
  cityImageRoute(router, secrets);
  createUserRoute(router, secrets);

  return router;
};

export default registerUtilsRouter;
