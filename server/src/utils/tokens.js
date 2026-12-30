import crypto from "node:crypto";
import jwt from "jsonwebtoken";

export const hashRefreshToken = token => crypto.createHash("sha256").update(token).digest("hex");
export const refreshExpiry = (days = Number(process.env.REFRESH_TOKEN_DAYS || 7)) =>
  new Date(Date.now() + days * 24 * 60 * 60 * 1000);

export function signAccessToken(user) {
  return jwt.sign({ sub: user._id.toString(), role: user.role }, process.env.JWT_ACCESS_SECRET, {
    expiresIn: process.env.ACCESS_TOKEN_TTL || "15m"
  });
}
export function signRefreshToken(user) {
  return jwt.sign({ sub: user._id.toString(), type: "refresh" }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: `${Number(process.env.REFRESH_TOKEN_DAYS || 7)}d`
  });
}