import { Router, Request, Response } from "express";
import axios from "axios";
import validateApiKey from "../../../../utils/validateApiKey";
import { RuntimeSecrets } from "../../../../config/getRuntimeSecrets";
import { handleApiError } from "../../../../utils/handleApiError";

const autocompleteRoute = (router: Router, secrets: RuntimeSecrets): void => {
  router.get(
    "/v1/autocomplete",
    validateApiKey(secrets.internalProxyApiKey),
    async (req: Request, res: Response): Promise<void> => {
      try {
        const { term, locale, types, max } = req.query;

        if (!term) {
          res
            .status(400)
            .json({ error: "Missing required query parameter: term" });
          return;
        }

        const response = await axios.get(
          "https://autocomplete.travelpayouts.com/places2",
          {
            params: {
              term,
              locale,
              "types[]": types,
              max,
            },
          }
        );

        res.status(response.status).json(response.data);
        return;
      } catch (err: unknown) {
        handleApiError(err, req, res, "Travelpayouts autocomplete API error");
        return;
      }
    }
  );
};

export default autocompleteRoute;
