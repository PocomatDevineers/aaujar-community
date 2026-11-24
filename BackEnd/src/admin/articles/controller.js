import { createCrudHandlers } from "../crud.js";
import Article from "./model.js";
import { recordContentEvent } from "../digest/event.js";

export const {
  list: listArticlesAdmin,
  get: getArticle,
  create: createArticle,
  update: updateArticle,
  remove: deleteArticle,
} = createCrudHandlers({
  Model: Article,
  label: "Article",
  required: ["slug", "title"],
  unique: { slug: "slug" },
  sort: { order: 1, createdAt: -1 },
  onCreated: item =>
    recordContentEvent("New journal article", item.title, `/journal/${item.slug}`),
});

export async function getArticleBySlug(req, res) {
  const article = await Article.findOne({ slug: req.params.slug }).lean();
  if (!article) return res.status(404).json({ status: false, message: "Article not found." });
  res.json({ status: true, data: article });
}

export async function updateArticleBySlug(req, res) {
  const article = await Article.findOneAndUpdate(
    { slug: req.params.slug },
    req.body,
    { returnDocument: "after", runValidators: true },
  ).lean();
  if (!article) return res.status(404).json({ status: false, message: "Article not found." });
  res.json({ status: true, data: article });
}

export async function deleteArticleBySlug(req, res) {
  const article = await Article.findOneAndDelete({ slug: req.params.slug });
  if (!article) return res.status(404).json({ status: false, message: "Article not found." });
  res.json({ status: true, message: "Deleted" });
}
