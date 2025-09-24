import { Request, Response, NextFunction } from "express";
import allowedOrigins from "../config/cors";
import * as logger from "firebase-functions/logger";

const validateApiKey = (expectedKeyParam: string) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const incomingKey = req.headers["x-api-key"] as string | undefined;
    const origin = req.headers.origin;

    if (incomingKey && incomingKey === expectedKeyParam) {
      return next();
    }

    if (origin && allowedOrigins.includes(origin)) {
      return next();
    }

    logger.warn("Unauthorized request blocked", {
      origin,
      path: req.originalUrl,
      ip: req.ip,
    });

    res.status(401).json({
      code: 401,
      message: "Unauthorized: Invalid API key or origin",
    });
  };
};

export default validateApiKey;
