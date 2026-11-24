import { Router } from "express";
import productRoutes from "./products/route.js";
import categoryRoutes from "./categories/route.js";
import galleryRoutes from "./gallery/route.js";
import studentWorkRoutes from "./studentWorks/route.js";
import courseRoutes from "./courses/route.js";
import articleRoutes from "./articles/route.js";
import settingRoutes from "./settings/route.js";
import staffRoutes from "./auth/staffRoutes.js";
import productInquiryRoutes from "./productInquiries/route.js";
import generalInquiryRoutes from "./generalInquiries/route.js";
import subscriberRoutes from "./subscribers/route.js";
import uploadRoutes from "./uploads/route.js";

const router = Router();

router.get("/", (_req, res) => {
  res.json({ status: true, data: { message: "Admin API" } });
});

router.use("/products", productRoutes);
router.use("/categories", categoryRoutes);
router.use("/gallery", galleryRoutes);
router.use("/student-works", studentWorkRoutes);
router.use("/courses", courseRoutes);
router.use("/articles", articleRoutes);
router.use("/settings", settingRoutes);
router.use("/staff", staffRoutes);
router.use("/product-inquiries", productInquiryRoutes);
router.use("/general-inquiries", generalInquiryRoutes);
router.use("/subscribers", subscriberRoutes);
router.use("/uploads", uploadRoutes);

export default router;
