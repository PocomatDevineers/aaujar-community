import { Router } from "express";
import {
  createStudentWork,
  deleteStudentWork,
  getStudentWork,
  listStudentWorksAdmin,
  updateStudentWork,
  updateStudentWorkBySlug,
  deleteStudentWorkBySlug,
  getStudentWorkBySlug,
} from "./controller.js";

const router = Router();

router.get("/", listStudentWorksAdmin);
router.get("/by-slug/:slug", getStudentWorkBySlug);
router.patch("/by-slug/:slug", updateStudentWorkBySlug);
router.delete("/by-slug/:slug", deleteStudentWorkBySlug);
router.get("/:id", getStudentWork);
router.post("/", createStudentWork);
router.patch("/:id", updateStudentWork);
router.delete("/:id", deleteStudentWork);

export default router;
