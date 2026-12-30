import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import rateLimit from "express-rate-limit";
import User from "../models/User.js";
import { hashRefreshToken, refreshExpiry, signAccessToken, signRefreshToken } from "../utils/tokens.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
const authLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: "draft-7", legacyHeaders: false });
const cookieName = "myntra_refresh";
const cookieOptions = () => ({
  httpOnly: true, secure: process.env.COOKIE_SECURE === "true",
  sameSite: "lax", path: "/api/auth", maxAge: Number(process.env.REFRESH_TOKEN_DAYS || 7) * 86400000
});
const safeUser = user => ({ id: user._id, name: user.name, email: user.email, role: user.role });

async function issueSession(user, res) {
  const refreshToken = signRefreshToken(user);
  user.refreshSessions = user.refreshSessions.filter(session => session.expiresAt > new Date());
  user.refreshSessions.push({ tokenHash: hashRefreshToken(refreshToken), expiresAt: refreshExpiry() });
  await user.save();
  res.cookie(cookieName, refreshToken, cookieOptions());
  return { user: safeUser(user), accessToken: signAccessToken(user) };
}

router.post("/register", authLimit, async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name?.trim() || !/^\S+@\S+\.\S+$/.test(email || "") || typeof password !== "string" || password.length < 8)
      return res.status(400).json({ message: "Enter a name, valid email and password of at least 8 characters" });
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name: name.trim(), email: email.toLowerCase().trim(), passwordHash });
    res.status(201).json(await issueSession(user, res));
  } catch (error) { next(error); }
});

router.post("/login", authLimit, async (req, res, next) => {
  try {
    const email = String(req.body.email || "").toLowerCase().trim();
    const user = await User.findOne({ email }).select("+passwordHash");
    if (!user || !(await bcrypt.compare(String(req.body.password || ""), user.passwordHash)))
      return res.status(401).json({ message: "Invalid email or password" });
    res.json(await issueSession(user, res));
  } catch (error) { next(error); }
});

router.post("/refresh", async (req, res, next) => {
  try {
    const token = req.cookies[cookieName];
    if (!token) return res.status(401).json({ message: "Refresh session missing" });
    let payload;
    try { payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET); }
    catch { res.clearCookie(cookieName, cookieOptions()); return res.status(401).json({ message: "Refresh session expired" }); }
    const user = await User.findById(payload.sub);
    const tokenHash = hashRefreshToken(token);
    const session = user?.refreshSessions.find(s => s.tokenHash === tokenHash && s.expiresAt > new Date());
    if (!user || payload.type !== "refresh" || !session) {
      if (user) { user.refreshSessions = []; await user.save(); }
      res.clearCookie(cookieName, cookieOptions());
      return res.status(401).json({ message: "Refresh session is no longer valid" });
    }
    user.refreshSessions = user.refreshSessions.filter(s => s._id.toString() !== session._id.toString());
    const result = await issueSession(user, res);
    res.json(result);
  } catch (error) { next(error); }
});

router.post("/logout", async (req, res, next) => {
  try {
    const token = req.cookies[cookieName];
    if (token) {
      try {
        const payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
        const user = await User.findById(payload.sub);
        if (user) { user.refreshSessions = user.refreshSessions.filter(s => s.tokenHash !== hashRefreshToken(token)); await user.save(); }
      } catch { /* Expired token is already unusable. */ }
    }
    res.clearCookie(cookieName, cookieOptions());
    res.json({ message: "Logged out" });
  } catch (error) { next(error); }
});

router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ user: safeUser(user) });
  } catch (error) { next(error); }
});

export default router;