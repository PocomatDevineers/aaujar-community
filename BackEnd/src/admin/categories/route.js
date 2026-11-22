import { Router } from "express";
import {
  createCategory,
  deleteCategory,
  getCategory,
  listCategoriesAdmin,
  updateCategory,
} from "./controller.js";

const router = Router();

router.get("/", listCategoriesAdmin);
router.get("/:id", getCategory);
router.post("/", createCategory);
router.patch("/:id", updateCategory);
router.delete("/:id", deleteCategory);

export default router;
