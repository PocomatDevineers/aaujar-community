import { Router } from "express";
import authRoutes from "../admin/auth/route.js";
import {
  createGeneralInquiry,
  createProductInquiry,
  getProduct,
  getSettings,
  getStudentWork,
  listCategories,
  listGallery,
  listProducts,
  listStudentWorks,
  subscribe,
} from "./controller.js";

const router = Router();

router.get("/health", (_req, res) => {
  res.json({ status: true, data: { message: "OK" } });
});

router.use("/auth", authRoutes);

router.get("/products", listProducts);
router.get("/products/:id", getProduct);
router.get("/categories", listCategories);
router.get("/gallery", listGallery);
router.get("/student-works", listStudentWorks);
router.get("/student-works/:slug", getStudentWork);
router.get("/settings", getSettings);

router.post("/inquiries/product", createProductInquiry);
router.post("/inquiries/general", createGeneralInquiry);
router.post("/subscribers", subscribe);

export default router;
