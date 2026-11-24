import { Router } from "express";
import { requireAdmin } from "../../middleware/auth.js";
import {
  createStaff,
  deleteStaff,
  getStaff,
  listStaff,
  updateStaff,
} from "./staffController.js";

const router = Router();

router.get("/", listStaff);
router.get("/:id", getStaff);
router.post("/", requireAdmin, createStaff);
router.patch("/:id", updateStaff);
router.delete("/:id", deleteStaff);

export default router;
