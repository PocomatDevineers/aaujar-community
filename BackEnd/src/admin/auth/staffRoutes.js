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

router.get("/", requireAdmin, listStaff);
router.get("/:id", requireAdmin, getStaff);
router.post("/", requireAdmin, createStaff);
router.patch("/:id", requireAdmin, updateStaff);
router.delete("/:id", requireAdmin, deleteStaff);

export default router;
