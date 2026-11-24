import { ARTICLES } from "@/shared/data/data"
import { apiDelete, apiPatch, apiPost } from "@/shared/utils/api"
import { DEMO_DATA_ENABLED } from "@/shared/utils/demoData"

const STORAGE_KEY = "aaujar-articles"

export type ArticleSection = {
  heading: string
  body: string
}

export type Article = {
  slug: string
  title: string
  category: string
  date: string
  image: string
  featured: boolean
  excerpt: string
  readTime: string
  sections: ArticleSection[]
  order: number
}

export const DEFAULT_ARTICLES: Article[] = ARTICLES.map((article, index) => ({
  ...article,
  order: index + 1,
}))

const sectionsFromApi = (value: unknown): ArticleSection[] =>
  Array.isArray(value)
    ? value.map((section) => {
        const item = section && typeof section === "object" ? section : {}
        return {
          heading: String((item as Record<string, unknown>).heading ?? ""),
          body: String((item as Record<string, unknown>).body ?? ""),
        }
      })
    : []

export function setCachedArticles(articles: Article[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(articles))
}

export function getArticles(): Article[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored
      ? JSON.parse(stored)
      : DEMO_DATA_ENABLED
        ? DEFAULT_ARTICLES
        : []
  } catch {
    return DEMO_DATA_ENABLED ? DEFAULT_ARTICLES : []
  }
}

export function fromApiArticle(item: Record<string, unknown>): Article {
  return {
    slug: String(item.slug ?? ""),
    title: String(item.title ?? ""),
    category: String(item.category ?? ""),
    date: String(item.date ?? ""),
    image: String(item.image ?? ""),
    featured: Boolean(item.featured),
    excerpt: String(item.excerpt ?? ""),
    readTime: String(item.readTime ?? ""),
    sections: sectionsFromApi(item.sections),
    order: Number(item.order ?? 0),
  }
}

const toApiArticle = (article: Article) => ({
  slug: article.slug,
  title: article.title,
  category: article.category,
  date: article.date,
  image: article.image,
  featured: article.featured,
  excerpt: article.excerpt,
  readTime: article.readTime,
  sections: article.sections,
  order: article.order,
})

async function syncArticles(previous: Article[], next: Article[]) {
  const previousSlugs = new Set(previous.map((article) => article.slug))
  const nextSlugs = new Set(next.map((article) => article.slug))

  const saved = await Promise.all(
    next.map(async (article) => {
      if (!previousSlugs.has(article.slug)) {
        const response = await apiPost<Record<string, unknown>>(
          "/admin/articles",
          toApiArticle(article),
        )
        return fromApiArticle(response.data)
      }
      const response = await apiPatch<Record<string, unknown>>(
        `/admin/articles/by-slug/${encodeURIComponent(article.slug)}`,
        toApiArticle(article),
      )
      return fromApiArticle(response.data)
    }),
  )

  await Promise.all(
    previous
      .filter((article) => !nextSlugs.has(article.slug))
      .map((article) =>
        apiDelete(
          `/admin/articles/by-slug/${encodeURIComponent(article.slug)}`,
        ),
      ),
  )

  return saved
}

export function storeArticles(articles: Article[]) {
  const previous = getArticles()
  return syncArticles(previous, articles).then((synced) => {
    setCachedArticles(synced)
    return synced
  })
}
