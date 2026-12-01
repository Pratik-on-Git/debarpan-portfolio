import type { LeadSource } from "@/lib/leadConfig"

// Public route constants — never hardcode storefront paths in components.
// The portfolio's home page is the designer page itself ("/"); its case
// studies live under "/works". The older "/designer" paths redirect (see
// next.config.ts), so links shared before the move still land.
export const WEBSITE_HOME = "/"
export const WEBSITE_WORKS = "/works"
export const WEBSITE_RAPPER = "/rapper"
export const WEBSITE_CONTACT = "/contact"
// A project case study ("/works/hibiscus-district").
export const WEBSITE_PROJECT = (slug: string) => `${WEBSITE_WORKS}/${slug}`
// Contact form pre-filled for the page the visitor came from.
export const WEBSITE_CONTACT_FOR = (source: LeadSource) => `${WEBSITE_CONTACT}?for=${source}`

export const AUTH_LOGIN = "/auth/login"
