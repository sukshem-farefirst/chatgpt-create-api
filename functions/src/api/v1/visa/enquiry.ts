import { Router, Request, Response } from "express";
import validateApiKey from "../../../utils/validateApiKey";
import { db, FieldValue } from "../../../config/admin";
import parseSafeJsonBody from "../../../utils/parseSafeJsonBody";
import { RuntimeSecrets } from "../../../config/getRuntimeSecrets";
import { handleApiError } from "../../../utils/handleApiError";

const COLLECTION_NAME = "visa_enquiries";

interface VisaEnquiryRequestBody {
  name: string;
  email: string;
  phone_no: string;
  country: string;
  no_of_travelers:number;
  price:number;
  currency_code:string;
  user_country:string;
  category:string;
  country_code:string;
}

const visaEnquiryRoute = (router: Router, secrets: RuntimeSecrets): void => {
  router.post(
    "/enquiry",
    validateApiKey(secrets.internalProxyApiKey),
    async (req: Request, res: Response): Promise<void> => {
      try {
        const parsedBody = parseSafeJsonBody(req.body);

        if (!parsedBody || Object.keys(parsedBody).length === 0) {
          res.status(400).json({ status: false, message: "Request body is empty" });
          return;
        }

        const { name, email, country, phone_no, no_of_travelers, price, currency_code, user_country, category, country_code } = parsedBody as VisaEnquiryRequestBody;

        if (!name || !email ||  !country || !phone_no || !no_of_travelers || !price || !currency_code || !user_country || !category || !country_code  ) {
          res.status(400).json({
            status: false,
            message: "Missing required fields (name, email, phone, country....)",
          });
          return;
        }

        await db.collection(COLLECTION_NAME).add({
          ...parsedBody,
          created_at: FieldValue.serverTimestamp(),
        });

        res.status(200).json({
          status: true,
          message: "Visa enquiry submitted successfully",
        });
      } catch (err) {
        handleApiError(err, req, res, "Failed to create visa enquiry:");
      }
    }
  );
};

export default visaEnquiryRoute;
