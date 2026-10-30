import type { LeadSource } from "@/lib/leadConfig"

// Public route constants — never hardcode storefront paths in components.
export const WEBSITE_HOME = "/"
export const WEBSITE_DESIGNER = "/designer"
export const WEBSITE_RAPPER = "/rapper"
export const WEBSITE_CONTACT = "/contact"
// Contact form pre-filled for the page the visitor came from.
export const WEBSITE_CONTACT_FOR = (source: LeadSource) => `${WEBSITE_CONTACT}?for=${source}`

export const AUTH_LOGIN = "/auth/login"
