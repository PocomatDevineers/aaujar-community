import { Router } from "express";
import authRoutes from "../admin/auth/route.js";
import { formLimiter } from "../middleware/rateLimit.js";
import {
  confirmInquiry,
  confirmSubscription,
  createGeneralInquiry,
  createProductInquiry,
  getProduct,
  getArticle,
  getCourse,
  getSettings,
  getStudentWork,
  listArticles,
  listCategories,
  listCourses,
  listGallery,
  listProducts,
  listStudentWorks,
  subscribe,
  unsubscribeSubscription,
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
router.get("/courses", listCourses);
router.get("/courses/:slug", getCourse);
router.get("/articles", listArticles);
router.get("/articles/:slug", getArticle);
router.get("/settings", getSettings);

router.post("/inquiries/product", formLimiter, createProductInquiry);
router.post("/inquiries/general", formLimiter, createGeneralInquiry);
router.get("/inquiries/confirm", confirmInquiry);
router.post("/subscribers", formLimiter, subscribe);
router.get("/subscribers/confirm", confirmSubscription);
router.get("/subscribers/unsubscribe", unsubscribeSubscription);

export default router;
