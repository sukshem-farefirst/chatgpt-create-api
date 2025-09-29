import { Request, Response } from "express";
import axios, { AxiosError } from "axios";

export function handleApiError(
  err: unknown,
  req: Request,
  res: Response,
  customMessage = ""
): void {
  const isAxios = axios.isAxiosError(err);
  const axiosErr = err as AxiosError;

  const errorMessage =
    (err as any)?.message || (isAxios ? axiosErr.message : "Unknown error");

  // server logiging
  console.error(customMessage || "API Error:", {
    errorMessage,
    url: req.originalUrl,
    method: req.method,
    body: req.body,
    query: req.query,
    axiosResponse: isAxios ? axiosErr.response?.data : null,
    axiosStatus: isAxios ? axiosErr.response?.status : null,
  });

  // Prepare response for client
  const status = isAxios
    ? axiosErr.response?.status || 500
    : (err as any)?.code === "auth/argument-error"
    ? 400
    : 500;

  const message = errorMessage;
  const details = isAxios
    ? axiosErr.response?.data
    : {
        name: (err as any)?.name,
        code: (err as any)?.code,
        stack:
          process.env.NODE_ENV === "development"
            ? (err as any)?.stack
            : undefined,
      };

  res.status(status).json({
    code: status,
    message,
    details,
  });
}
