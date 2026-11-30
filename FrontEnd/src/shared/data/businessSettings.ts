import aaujarLogo from "@/assets/aaujar-logo.png"
import { apiPatch } from "@/shared/utils/api"

const STORAGE_KEY = "aaujar-business-settings"

export type BusinessSettings = {
  name: string
  tagline: string
  email: string
  phone: string
  location: string
  instagram: string
  facebook: string
  instagramUrl: string
  facebookUrl: string
  tiktokUrl: string
  currency: string
  logo: string
}

export const DEFAULT_BUSINESS_SETTINGS: BusinessSettings = {
  name: "AAUJAR by Ajita",
  tagline: "Fashion. Craft. Identity.",
  email: "hello@aaujarbyajita.com.np",
  phone: "+977 9800000000",
  location: "Pokhara, Nepal",
  instagram: "@aaujarbyajita",
  facebook: "Aaujar by Ajita",
  instagramUrl: "",
  facebookUrl: "",
  tiktokUrl: "",
  currency: "NPR",
  logo: aaujarLogo,
}

export function setCachedBusinessSettings(settings: BusinessSettings) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
}

export function getBusinessSettings(): BusinessSettings {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored
      ? { ...DEFAULT_BUSINESS_SETTINGS, ...JSON.parse(stored) }
      : DEFAULT_BUSINESS_SETTINGS
  } catch {
    return DEFAULT_BUSINESS_SETTINGS
  }
}

export function fromApiBusinessSettings(
  item: Record<string, unknown> | null,
): BusinessSettings {
  if (!item) return DEFAULT_BUSINESS_SETTINGS
  return {
    name: String(item.name ?? DEFAULT_BUSINESS_SETTINGS.name),
    tagline: String(item.tagline ?? DEFAULT_BUSINESS_SETTINGS.tagline),
    email: String(item.email ?? DEFAULT_BUSINESS_SETTINGS.email),
    phone: String(item.phone ?? DEFAULT_BUSINESS_SETTINGS.phone),
    location: String(item.location ?? DEFAULT_BUSINESS_SETTINGS.location),
    instagram: String(item.instagram ?? DEFAULT_BUSINESS_SETTINGS.instagram),
    facebook: String(item.facebook ?? DEFAULT_BUSINESS_SETTINGS.facebook),
    instagramUrl: String(item.instagramUrl ?? DEFAULT_BUSINESS_SETTINGS.instagramUrl),
    facebookUrl: String(item.facebookUrl ?? DEFAULT_BUSINESS_SETTINGS.facebookUrl),
    tiktokUrl: String(item.tiktokUrl ?? DEFAULT_BUSINESS_SETTINGS.tiktokUrl),
    currency: String(item.currency ?? DEFAULT_BUSINESS_SETTINGS.currency),
    logo: String(item.logo ?? DEFAULT_BUSINESS_SETTINGS.logo),
  }
}

export async function storeBusinessSettings(settings: BusinessSettings) {
  await apiPatch("/admin/settings", {
    name: settings.name,
    tagline: settings.tagline,
    email: settings.email,
    phone: settings.phone,
    location: settings.location,
    instagram: settings.instagram,
    facebook: settings.facebook,
    instagramUrl: settings.instagramUrl,
    facebookUrl: settings.facebookUrl,
    tiktokUrl: settings.tiktokUrl,
    currency: settings.currency,
    logo: settings.logo,
  })
  setCachedBusinessSettings(settings)
}
