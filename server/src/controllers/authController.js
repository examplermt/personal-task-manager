import User from "../models/User.js";
import { signToken } from "../utils/token.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  maxAge: 7 * 24 * 60 * 60 * 1000
};

function sendAuth(res, user) {
  const token = signToken(user._id);
  res.cookie("token", token, cookieOptions);
  res.json({ token, user: { id: user._id, name: user.name, email: user.email, notificationEmail: user.notificationEmail } });
}

export const signup = asyncHandler(async (req, res) => {
  const exists = await User.findOne({ email: req.body.email });
  if (exists) return res.status(409).json({ message: "Email already registered" });
  const user = await User.create(req.body);
  sendAuth(res.status(201), user);
});

export const login = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user || !(await user.matchPassword(req.body.password))) {
    return res.status(401).json({ message: "Invalid email or password" });
  }
  sendAuth(res, user);
});

export const logout = (_req, res) => {
  res.clearCookie("token", cookieOptions);
  res.json({ message: "Logged out" });
};

export const me = (req, res) => {
  res.json({ user: req.user });
};
