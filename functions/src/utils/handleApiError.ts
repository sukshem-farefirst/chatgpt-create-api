import { Request, Response } from "express";
import axios, { AxiosError } from "axios";

export function handleApiError(
  err: unknown,
  req: Request,
  res: Response,
  customMessage = ""
): void {
   
    // Server Logging
  const isAxios = axios.isAxiosError(err);
  const axiosErr = err as AxiosError;
  console.error(customMessage || "API Error:", {
    errorMessage: (err as any)?.message || "Unknown error",
    url: req.originalUrl,
    method: req.method,
    body: req.body,
    query: req.query,
    axiosResponse: isAxios ? axiosErr.response?.data : null,
    axiosStatus: isAxios ? axiosErr.response?.status : null,
    stack: (err as any)?.stack || null,
  });

  // Client response
  const status = isAxios ? axiosErr.response?.status || 500 : 500;
  const message = isAxios ? axiosErr.message : "Unexpected error";
  const details = isAxios ? axiosErr.response?.data : undefined;

  res.status(status).json({
    code: status,
    message,
    details,
  });
}
