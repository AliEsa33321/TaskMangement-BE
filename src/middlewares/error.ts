import { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";

export function errorHandler(
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      success: false,
      code: "VALIDATION_ERROR",
      message: "Invalid input",
      details: err.issues.map((i) => ({
        path: i.path.join("."),
        msg: i.message,
      })),
    });
  }
  const status = err.status || 500;
  return res
    .status(status)
    .json({ success: false, message: err.message ?? "Server error" });
}
