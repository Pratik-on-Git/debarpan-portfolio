// Single source of truth for lead (contact-form) vocabularies. Shared by the
// Mongoose model, Zod schemas, API routes, the public form and the admin UI,
// so a label or limit is only ever changed here.
//
// Pure module (no "@/" imports): unit tests import it directly with Node.

export const LEAD_TICKET_PREFIX = "DP"

// Order = the order of the topic tags on the contact form (Figma "CONTACT":
// the four design topics first, then the rapper's).
export const INQUIRY_TYPES = [
    { value: "hire", label: "Hire Me Full-Time", hint: "A full-time Design Lead / Senior UI/UX role" },
    { value: "uiux", label: "UI/UX design", hint: "Apps, websites and product flows" },
    { value: "visual", label: "Visual design", hint: "Branding, visuals, art direction" },
    { value: "system", label: "Design system", hint: "Components, tokens and documentation" },
    { value: "music", label: "Music & features", hint: "Verses, features, collaborations" },
    { value: "booking", label: "Booking & shows", hint: "Live shows, events, appearances" },
    { value: "collaboration", label: "Brand collaboration", hint: "Campaigns, partnerships" },
    { value: "other", label: "Something else", hint: "Anything that doesn't fit above" },
    // Retired from the form (replaced by the four design topics) but kept
    // valid, so leads already stored with it still validate, filter and
    // export with their label.
    { value: "design", label: "Design project", hint: "Branding, visuals, art direction" },
] as const

export type InquiryType = (typeof INQUIRY_TYPES)[number]["value"]
export const INQUIRY_TYPE_VALUES = INQUIRY_TYPES.map((type) => type.value) as [InquiryType, ...InquiryType[]]

// Values the public form no longer offers (still accepted and shown in admin).
export const LEGACY_INQUIRY_TYPES: readonly InquiryType[] = ["design"]
export const FORM_INQUIRY_TYPES = INQUIRY_TYPES.filter((type) => !LEGACY_INQUIRY_TYPES.includes(type.value))

// Which portfolio page sent the visitor to the form (via /contact?for=…).
export const LEAD_SOURCES = ["designer", "rapper", "contact"] as const
export type LeadSource = (typeof LEAD_SOURCES)[number]

// Default inquiry type pre-selected for a source page.
export const SOURCE_DEFAULT_TYPE: Record<LeadSource, InquiryType | ""> = {
    // The designer pages' buttons read "Hire me".
    designer: "hire",
    rapper: "music",
    contact: "",
}

// Pipeline the owner moves a lead through. `tone` drives badge colours.
export const LEAD_STATUSES = [
    { value: "new", label: "New", tone: "info", description: "Not handled yet." },
    { value: "contacted", label: "Contacted", tone: "warning", description: "You replied or reached out." },
    { value: "in_progress", label: "In discussion", tone: "warning", description: "Scoping, quoting or negotiating." },
    { value: "won", label: "Booked", tone: "success", description: "Confirmed work or booking." },
    { value: "closed", label: "Closed", tone: "muted", description: "No further action (declined, spam, not a fit)." },
] as const

export type LeadStatus = (typeof LEAD_STATUSES)[number]["value"]
export const LEAD_STATUS_VALUES = LEAD_STATUSES.map((status) => status.value) as [LeadStatus, ...LeadStatus[]]

export const LEAD_LIMITS = {
    nameMin: 2,
    nameMax: 80,
    emailMax: 254,
    phoneMax: 24,
    companyMax: 120,
    messageMin: 10,
    messageMax: 2000,
    notesMax: 4000,
    searchMax: 200,
    pageSizeMax: 100,
    bulkMax: 100,
    exportMax: 5000,
} as const

export const LEAD_SORTS = [
    { value: "newest", label: "Newest first" },
    { value: "oldest", label: "Oldest first" },
    { value: "name", label: "Name A–Z" },
] as const
export type LeadSort = (typeof LEAD_SORTS)[number]["value"]

// Public form anti-abuse. Submissions faster than this after the form mounted
// are treated as bots (no human types a 10-character message that fast).
export const MIN_FILL_MS = 2500
// Same email + same message inside this window returns the first ticket.
export const DUPLICATE_WINDOW_MS = 10 * 60 * 1000

export const statusMeta = (value: string) =>
    LEAD_STATUSES.find((status) => status.value === value) ?? LEAD_STATUSES[0]

export const inquiryLabel = (value: string) =>
    INQUIRY_TYPES.find((type) => type.value === value)?.label ?? "Unspecified"

export const isLeadSource = (value: unknown): value is LeadSource =>
    typeof value === "string" && (LEAD_SOURCES as readonly string[]).includes(value)
