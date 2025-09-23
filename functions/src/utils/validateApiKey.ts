import { Request, Response, NextFunction } from "express";

const allowedOrigins: string[] = [
  "https://super.staging.net.in",
  "https://super.farefirst.com",
  "https://www.super.staging.net.in",
  "https://www.farefirst.com",
  "https://staging.net.in",
  "https://farefirst.com",
  "https://www.staging.net.in",
  "https://www.farefirst.com",
  "https://farefirst-debug.firebaseapp.com",
  "https://www.farefirst-debug.firebaseapp.com",
  "http://localhost:5000",
];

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

    res.status(401).json({ error: "Unauthorized: Invalid API key or origin" });
  };
};

export default validateApiKey;
