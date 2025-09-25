import { Router, Request, Response } from "express";
import { bucket } from "../../../config/admin";

const countryImageRoute = (router: Router): void => {
  router.get(
    "/country/:folderName/:fileName",
    async (req: Request, res: Response) => {
      const { folderName, fileName } = req.params;
      const imagePath = `country_images/${folderName}/${fileName}`;

      try {
        const file = bucket.file(imagePath);
        const [exists] = await file.exists();

        if (!exists) {
          return res.status(404).json({ error: "File not found" });
        }

        const stream = file.createReadStream();

        let responseSent = false;

        stream.on("error", (error) => {
          if (!responseSent) {
            console.error("Error streaming file:", error.message);
            responseSent = true;
            res.status(500).json({ error: "Error reading file" });
            return;
          }
        });

        res.set("Content-Type", "image/png");
        responseSent = true;
        return stream.pipe(res);
      } catch (err: any) {
        console.error("Error fetching image:", err.message);
        return res.status(500).json({ error: "Internal Server Error" });
      }
    }
  );
};

export default countryImageRoute;
