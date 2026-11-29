// Contact page content (Figma "CONTACT" frame). Copy only — the form's
// fields and topics come from lib/leadConfig.ts / lib/zodSchema.ts, and the
// email address, coordinates and social links from lib/site.ts.

import type { InquiryType } from "@/lib/leadConfig"

export type WorkingOption = {
    id: string
    title: string
    text: string
    cta: string
    topic?: InquiryType
    email?: { subject: string }
    featured?: boolean
}

export const CONTACT_CONTENT = {
    meta: {
        title: "Contact",
        description: "Design projects, features, shows and collaborations — send a message and get a reply by email.",
    },

    // Sticky local nav. `id`s match the sections on the page.
    localNav: {
        title: "Contact",
        items: [
            { id: "email", label: "Email" },
            { id: "enquiry", label: "Project enquiry" },
            { id: "elsewhere", label: "Elsewhere" },
        ],
        cta: "Email me",
    },

    hero: {
        title: "hello.",
        lead: "Tell me what you are building. A few lines is plenty to start.",
    },

    email: {
        label: "Email",
        text: "The fastest way to reach me.",
        write: "Write an email",
        copy: "Copy",
    },

    location: {
        label: "Based in",
        coordinates: "22° N & 88° E",
        // One entry per line.
        text: ["India · IST (UTC+5:30).", "Working with teams anywhere."],
    },

    elsewhere: {
        label: "Elsewhere",
        // Labels of SITE.socials to list here; rows without an href yet show
        // "Soon" instead of a link.
        networks: ["LinkedIn", "Instagram"],
    },

    form: {
        title: "Start a project",
        lead: "Share the basics and I will come back with next steps.",
        submit: "Send message",
    },

    workingTogether: {
        eyebrow: "Working together",
        title: "Pick what fits.",
        // `featured` = the solid blue card. `topic` = the form topic an
        // "Enquire" link pre-selects; `email` = the link opens an email
        // instead (with this subject).
        options: [
            {
                id: "hire",
                title: "Directly Hire Me",
                text: "Debarpan is available for a full-time Design Lead / Senior UI/UX Designer Role.",
                cta: "Send me an email",
                email: { subject: "Full-time role" },
                featured: true,
            },
            {
                id: "full-project",
                title: "A full project",
                text: "From first diagnosis to shipped product: research, interface design and a system your team can run with.",
                cta: "Enquire",
                topic: "uiux",
            },
            {
                id: "focused-sprint",
                title: "A focused sprint",
                text: "One flow, one feature or one brand moment, designed and prototyped in a short, defined window.",
                cta: "Enquire",
                topic: "uiux",
            },
        ] as WorkingOption[],
    },
}
