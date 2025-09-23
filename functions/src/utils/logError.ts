import { Request } from "express";
import { AxiosError } from "axios";

function logApiError(err: any, req: Request, customMessage = ""): void {
  // If the error is an AxiosError, we can safely access response
  const axiosErr = err as AxiosError;

  console.error(customMessage || "API Error:", {
    errorMessage: err?.message || "Unknown error",
    url: req.originalUrl,
    method: req.method,
    body: req.body,
    query: req.query,
    axiosResponse: axiosErr.response?.data || null,
    axiosStatus: axiosErr.response?.status || null,
  });
}

export default logApiError;
