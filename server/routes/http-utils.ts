import type { Response } from "express";
import { z } from "zod";
import { AppError, isAppError } from "../errors";

const idParamSchema = z.coerce.number().int().positive();

export function parseId(value: unknown, fieldName: string): number {
  const parsed = idParamSchema.safeParse(value);
  if (!parsed.success) {
    throw new AppError(`Invalid ${fieldName}`, 400);
  }
  return parsed.data;
}

export function sendError(res: Response, err: unknown) {
  if (err instanceof z.ZodError) {
    return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join(".") });
  }

  if (isAppError(err)) {
    return res.status(err.statusCode).json({ message: err.message });
  }

  return res.status(500).json({ message: "Internal server error" });
}
