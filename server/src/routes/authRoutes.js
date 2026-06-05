import { Router } from "express";
import Joi from "joi";
import { login, logout, me, signup } from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validate.js";

const router = Router();

router.post(
  "/signup",
  validate(Joi.object({
    name: Joi.string().min(2).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(8).required(),
    notificationEmail: Joi.boolean().default(false)
  })),
  signup
);

router.post("/login", validate(Joi.object({ email: Joi.string().email().required(), password: Joi.string().required() })), login);
router.post("/logout", logout);
router.get("/me", protect, me);

export default router;
