import { Router } from "express";
import {
  createGalleryItem,
  deleteGalleryItem,
  getGalleryItem,
  listGalleryAdmin,
  updateGalleryItem,
} from "./controller.js";

const router = Router();

router.get("/", listGalleryAdmin);
router.get("/:id", getGalleryItem);
router.post("/", createGalleryItem);
router.patch("/:id", updateGalleryItem);
router.delete("/:id", deleteGalleryItem);

export default router;
