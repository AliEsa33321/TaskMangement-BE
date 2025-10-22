import { prisma } from "../config/prisma";
import { add } from "date-fns";
import crypto from "crypto";

/**
 * Middleware to enforce idempotency on POST routes
 */
export async function enforceIdempotency(req: any, res: any, next: any) {
  if (req.method !== "POST") return next();
  const key = req.headers["idempotency-key"];
  if (!key)
    return res
      .status(400)
      .json({ success: false, message: "Missing Idempotency-Key header" });

  const hash = crypto
    .createHash("sha256")
    .update(JSON.stringify(req.body))
    .digest("hex");

  const existing = await prisma.idempotencyKey.findUnique({ where: { key } });
  if (existing) {
    if (existing.requestHash !== hash) {
      return res
        .status(409)
        .json({
          success: false,
          message: "Idempotency key reuse with different body",
        });
    }
    return res.json({ success: true, data: existing.response });
  }

  // store a stub entry, we'll update later
  (req as any).idempotencyKey = key;
  (req as any).requestHash = hash;
  next();
}

export async function storeIdempotency(
  key: string,
  userId: string | null,
  requestHash: string,
  response: any
) {
  await prisma.idempotencyKey.create({
    data: {
      key,
      userId: userId ?? undefined,
      requestHash,
      response,
      expiresAt: add(new Date(), { days: 1 }),
    },
  });
}
