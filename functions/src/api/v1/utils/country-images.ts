import { Router, Request, Response, NextFunction } from "express";
import { bucket } from "../../../config/admin";

const countryImageRoute = (router: Router): void => {
  router.get(
    "/country/:folderName/:fileName",
    async (req: Request, res: Response, _next: NextFunction) => {
      const { folderName, fileName } = req.params;
      const imagePath = `country_images/${folderName}/${fileName}`;

      try {
        const file = bucket.file(imagePath);
        const [exists] = await file.exists();

        if (!exists) {
          return res.status(404).json({ error: "File not found" });
        }

        const stream = file.createReadStream();

        stream.on("error", (error) => {
          console.error("Error streaming file:", error.message);
          // Always return to stop further execution
          return res.status(500).json({ error: "Error reading file" });
        });

        res.set("Content-Type", "image/png");
        return stream.pipe(res); // <-- add return here
      } catch (err: any) {
        console.error("Error fetching image:", err.message);
        return res.status(500).json({ error: "Internal Server Error" });
      }
    }
  );
};

export default countryImageRoute;
