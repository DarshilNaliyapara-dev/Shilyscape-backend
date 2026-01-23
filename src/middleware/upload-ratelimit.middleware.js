import rateLimit from "express-rate-limit";

// Stricter rate limit specifically for uploads
export const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: "Too many uploads. Please try again after 15 minutes",
  validate: { xForwardedForHeader: false }
});