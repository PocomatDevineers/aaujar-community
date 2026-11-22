import { Router } from "express";
import {
  createProductInquiryAdmin,
  deleteProductInquiry,
  getProductInquiry,
  listProductInquiriesAdmin,
  updateProductInquiry,
} from "./controller.js";

const router = Router();

router.get("/", listProductInquiriesAdmin);
router.get("/:id", getProductInquiry);
router.post("/", createProductInquiryAdmin);
router.patch("/:id", updateProductInquiry);
router.delete("/:id", deleteProductInquiry);

export default router;
