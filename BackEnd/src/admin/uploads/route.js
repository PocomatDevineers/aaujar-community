import { Router } from "express";
import { imageUpload } from "../../middleware/upload.js";
import { uploadImage } from "./controller.js";

const router = Router();

router.post("/image", imageUpload.single("file"), uploadImage);

export default router;
