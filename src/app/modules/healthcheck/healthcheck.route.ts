import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { HealthcheckController } from "./healthcheck.controller";

const route = Router();

// Public (a monitor has no login) but every call reaches Supabase, so it is limited per IP
const healthcheckLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: Number(process.env.DB_HEALTHCHECK_RATE_LIMIT) || 30,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests, please try again later!",
  },
});

route.get("/", healthcheckLimiter, HealthcheckController.checkDatabase);

export const HealthcheckRoute = route;

// Server liveness for Render and uptime monitors. No limiter: it touches nothing but the process.
const liveness = Router();
liveness.get("/", HealthcheckController.checkServer);

export const LivenessRoute = liveness;
