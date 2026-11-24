import { Router } from "express";
import {
  createCourse,
  deleteCourse,
  deleteCourseBySlug,
  getCourse,
  getCourseBySlug,
  listCoursesAdmin,
  updateCourse,
  updateCourseBySlug,
} from "./controller.js";

const router = Router();

router.get("/", listCoursesAdmin);
router.get("/by-slug/:slug", getCourseBySlug);
router.patch("/by-slug/:slug", updateCourseBySlug);
router.delete("/by-slug/:slug", deleteCourseBySlug);
router.get("/:id", getCourse);
router.post("/", createCourse);
router.patch("/:id", updateCourse);
router.delete("/:id", deleteCourse);

export default router;
