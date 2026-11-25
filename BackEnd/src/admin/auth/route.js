import { Router } from "express";
import {
  changePassword,
  forgotPassword,
  login,
  logout,
  me,
  refresh,
  register,
  resetPassword,
} from "./controller.js";
import { protect } from "../../middleware/auth.js";
import { loginLimiter } from "../../middleware/rateLimit.js";

const router = Router();

router.post("/register", register);
router.post("/login", loginLimiter, login);
router.post("/refresh", refresh);
router.post("/logout", logout);
router.post("/forgot-password", loginLimiter, forgotPassword);
router.post("/reset-password", resetPassword);
router.get("/me", protect, me);
router.patch("/password", protect, changePassword);

export default router;
