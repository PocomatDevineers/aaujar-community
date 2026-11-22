import { Router } from "express";
import {
  createGeneralInquiryAdmin,
  deleteGeneralInquiry,
  getGeneralInquiry,
  listGeneralInquiriesAdmin,
  updateGeneralInquiry,
} from "./controller.js";

const router = Router();

router.get("/", listGeneralInquiriesAdmin);
router.get("/:id", getGeneralInquiry);
router.post("/", createGeneralInquiryAdmin);
router.patch("/:id", updateGeneralInquiry);
router.delete("/:id", deleteGeneralInquiry);

export default router;
