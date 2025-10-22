import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import pinoHttp from "pino-http";
import { env } from "./config/env";
import { errorHandler } from "./middlewares/error";
import rateLimit from "express-rate-limit";
import router from "./routes";

const app = express();
app.use(pinoHttp());
app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
app.use(cookieParser());
app.use(express.json({ limit: "2mb" }));

// app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 300 }));
app.get("/health", (_, res) => res.json({ ok: true, ts: Date.now() }));

app.use("/api/v1", router);
app.use(errorHandler);

export default app;
