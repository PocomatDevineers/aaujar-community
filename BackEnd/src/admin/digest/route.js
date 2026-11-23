import { Router } from "express";
import { sendContentDigest } from "./controller.js";

const router = Router();

router.post("/send", sendContentDigest);

export default router;
