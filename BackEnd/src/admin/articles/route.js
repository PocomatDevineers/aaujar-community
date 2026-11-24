import { Router } from "express";
import {
  createArticle,
  deleteArticle,
  deleteArticleBySlug,
  getArticle,
  getArticleBySlug,
  listArticlesAdmin,
  updateArticle,
  updateArticleBySlug,
} from "./controller.js";

const router = Router();

router.get("/", listArticlesAdmin);
router.get("/by-slug/:slug", getArticleBySlug);
router.patch("/by-slug/:slug", updateArticleBySlug);
router.delete("/by-slug/:slug", deleteArticleBySlug);
router.get("/:id", getArticle);
router.post("/", createArticle);
router.patch("/:id", updateArticle);
router.delete("/:id", deleteArticle);

export default router;
