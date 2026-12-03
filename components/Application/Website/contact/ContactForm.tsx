"use client"

import { useEffect, useId, useRef, useState, type ReactNode, type RefObject } from "react"
import { useSearchParams } from "next/navigation"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { CheckCircle2Icon, CopyIcon, Loader2Icon } from "lucide-react"
import { toast } from "sonner"
import { PillLabel, pillClassName } from "@/components/Application/Website/portfolio/Pill"
import { FieldError } from "@/components/ui/field"
import { ApiError, apiFetch } from "@/lib/apiClient"
import { CONTACT_CONTENT } from "@/lib/content/contact"
import { FORM_INQUIRY_TYPES, LEAD_LIMITS, SOURCE_DEFAULT_TYPE, isLeadSource, type InquiryType, type LeadSource } from "@/lib/leadConfig"
import { cn } from "@/lib/utils"
import { leadFormSchema, type LeadFormInput, type LeadFormValues } from "@/lib/zodSchema"
import { TOPIC_EVENT } from "./TopicLink"

const { form: copy } = CONTACT_CONTENT

const DRAFT_KEY = "dp:contact-draft"
// Phone is still accepted by the API (older leads, admin call/WhatsApp) but
// the current design doesn't ask for it, so it always posts empty.
const EMPTY: LeadFormInput = { name: "", email: "", phone: "", company: "", inquiryType: "" as LeadFormInput["inquiryType"], message: "" }

type Draft = Partial<Record<keyof LeadFormInput, string>>

const readDraft = (): Draft | null => {
    try {
        const raw = sessionStorage.getItem(DRAFT_KEY)
        return raw ? (JSON.parse(raw) as Draft) : null
    } catch {
        return null
    }
}

// Inputs from the design: 56px tall, #1A1A1A, hairline, radius 16.
const INPUT =
    "pf-smooth w-full rounded-2xl border border-pf-line bg-pf-panel px-5 text-base leading-[1.45] text-pf-ink outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-pf-subtle hover:border-pf-edge focus-visible:border-pf-lilac focus-visible:ring-3 focus-visible:ring-pf-lilac/20 aria-invalid:border-destructive aria-invalid:ring-destructive/20"
const LABEL = "text-sm leading-[1.45] text-pf-muted"

// The "Start a project" card on /contact. Same pipeline as before: Zod on
// both ends, draft kept in sessionStorage, ?for=designer|rapper pre-selects
// the topic, server field errors mapped inline, honeypot + time-to-fill
// anti-bot, reference number on success. "Enquire" links on the page
// (TopicLink) pre-select a topic too.
//
// Layout from the design: header, 50px, then the fields 24px apart (the
// submit pill is the last of them).
const ContactForm = () => {
    const searchParams = useSearchParams()
    const forParam = searchParams.get("for")
    const source: LeadSource | undefined = isLeadSource(forParam) ? forParam : undefined
    const ids = useId()

    const [submitting, setSubmitting] = useState(false)
    const [formError, setFormError] = useState<string | null>(null)
    const [ticketId, setTicketId] = useState<string | null>(null)
    // Measured with performance.now(): a duration, immune to device clock skew.
    const openedAt = useRef(0)
    const honeypot = useRef<HTMLInputElement>(null)
    const topicRow = useRef<HTMLDivElement>(null)

    const form = useForm<LeadFormInput, unknown, LeadFormValues>({
        resolver: zodResolver(leadFormSchema),
        defaultValues: EMPTY,
        mode: "onTouched",
    })
    const { register, handleSubmit, formState, control, reset, setError, setValue, getValues } = form
    const { errors } = formState
    const messageLength = (useWatch({ control, name: "message" }) ?? "").length

    // Restore an unsent draft (accidental reload / back button), then let the
    // page the visitor came from pre-select the topic if they hadn't chosen one.
    useEffect(() => {
        openedAt.current = performance.now()
        const draft = readDraft()
        if (draft) reset({ ...EMPTY, ...draft, phone: "" } as LeadFormInput)
        if (source && !getValues("inquiryType") && SOURCE_DEFAULT_TYPE[source]) {
            setValue("inquiryType", SOURCE_DEFAULT_TYPE[source] as LeadFormInput["inquiryType"])
        }
    }, [source, reset, setValue, getValues])

    // "Enquire" on a "Pick what fits." card: select its topic and slide that
    // tag into view in the (horizontally scrolling) tag row. Sets scrollLeft
    // directly: scrollIntoView would also scroll the page and fight the Lenis
    // glide that's already carrying the visitor to the form.
    useEffect(() => {
        const onTopic = (event: Event) => {
            const value = (event as CustomEvent<InquiryType>).detail
            setValue("inquiryType", value as LeadFormInput["inquiryType"], { shouldDirty: true })
            const row = topicRow.current
            const tag = row?.querySelector<HTMLElement>(`[data-topic="${value}"]`)
            if (row && tag) row.scrollTo({ left: Math.max(0, tag.offsetLeft - (row.clientWidth - tag.offsetWidth) / 2) })
        }
        window.addEventListener(TOPIC_EVENT, onTopic)
        return () => window.removeEventListener(TOPIC_EVENT, onTopic)
    }, [setValue])

    // Keep the draft in this tab's sessionStorage (cleared on success or when
    // the tab closes — never persisted across browser sessions).
    useEffect(
        () =>
            form.subscribe({
                formState: { values: true },
                callback: ({ values }) => {
                    try {
                        const hasContent = Object.values(values ?? {}).some((value) => typeof value === "string" && value.trim())
                        if (hasContent) sessionStorage.setItem(DRAFT_KEY, JSON.stringify(values))
                        else sessionStorage.removeItem(DRAFT_KEY)
                    } catch {
                        // Private mode / storage full: drafts are a nicety, not required.
                    }
                },
            }),
        [form]
    )

    const onSubmit = async (values: LeadFormValues) => {
        if (submitting) return
        setSubmitting(true)
        setFormError(null)
        try {
            const { data } = await apiFetch<{ ticketId: string }>("/api/lead", {
                method: "POST",
                body: {
                    ...values,
                    source,
                    website: honeypot.current?.value ?? "",
                    elapsedMs: Math.round(performance.now() - openedAt.current),
                },
            })
            try {
                sessionStorage.removeItem(DRAFT_KEY)
            } catch {}
            setTicketId(data.ticketId)
            reset(EMPTY)
        } catch (error) {
            if (error instanceof ApiError) {
                for (const [field, message] of Object.entries(error.fields)) {
                    if (field in EMPTY && field !== "phone") setError(field as keyof LeadFormInput, { message }, { shouldFocus: true })
                }
                setFormError(
                    Object.keys(error.fields).length
                        ? "Please check the highlighted fields."
                        : `${error.message}${error.status === 0 ? " Your message is still here." : ""}`
                )
            } else {
                setFormError("Something went wrong. Your message is still here — please try again.")
            }
        } finally {
            setSubmitting(false)
        }
    }

    if (ticketId) {
        return (
            <div role="status" className="flex flex-col items-start gap-6">
                <CheckCircle2Icon className="size-9 text-pf-lilac" aria-hidden />
                <div>
                    <h2 className="text-[clamp(2rem,3.2vw,2.5rem)] leading-[1.08] font-medium tracking-[-0.03em] text-pf-ink">Message received.</h2>
                    <p className="mt-3 text-lg leading-[1.45] tracking-[-0.015em] text-pf-muted">Thanks for reaching out — you&apos;ll hear back by email soon.</p>
                </div>
                <div className="pf-smooth flex items-center gap-2 rounded-2xl border border-pf-line bg-pf-panel py-2 pr-2 pl-4">
                    <span className="text-sm text-pf-muted">Reference</span>
                    <span className="font-mono text-sm font-semibold text-pf-ink">{ticketId}</span>
                    <button
                        type="button"
                        className="rounded-lg p-1.5 text-pf-muted transition-colors hover:text-pf-ink focus-visible:outline-2 focus-visible:outline-pf-lilac"
                        aria-label="Copy reference"
                        onClick={() =>
                            navigator.clipboard
                                ?.writeText(ticketId)
                                .then(() => toast.success("Reference copied."))
                                .catch(() => toast.error("Couldn't copy — select it instead."))
                        }
                    >
                        <CopyIcon className="size-4" />
                    </button>
                </div>
                <button
                    type="button"
                    className={pillClassName({ variant: "ghost" })}
                    onClick={() => {
                        setTicketId(null)
                        openedAt.current = performance.now()
                    }}
                >
                    Send another message
                </button>
            </div>
        )
    }

    return (
        <form onSubmit={(event) => handleSubmit(onSubmit)(event)} noValidate aria-busy={submitting} aria-labelledby={`${ids}-title`} className="flex flex-col gap-8 sm:gap-[50px]">
            <div className="flex flex-col gap-2.5">
                <h2 id={`${ids}-title`} className="text-[clamp(2rem,3.2vw,2.5rem)] leading-[1.08] font-medium tracking-[-0.03em] text-pf-ink">
                    {copy.title}
                </h2>
                <p className="text-lg leading-[1.45] tracking-[-0.015em] text-pf-muted">{copy.lead}</p>
            </div>

            <div className="flex flex-col gap-6">
                <div className="grid gap-6 sm:grid-cols-2 sm:gap-4">
                    <TextField id={`${ids}-name`} label="Your name" error={errors.name?.message}>
                        <input
                            id={`${ids}-name`}
                            autoComplete="name"
                            placeholder="Full name"
                            maxLength={LEAD_LIMITS.nameMax}
                            aria-invalid={Boolean(errors.name)}
                            aria-describedby={errors.name ? `${ids}-name-error` : undefined}
                            className={cn(INPUT, "h-14")}
                            {...register("name")}
                        />
                    </TextField>
                    <TextField id={`${ids}-email`} label="Email" error={errors.email?.message}>
                        <input
                            id={`${ids}-email`}
                            type="email"
                            inputMode="email"
                            autoComplete="email"
                            placeholder="name@company.com"
                            maxLength={LEAD_LIMITS.emailMax}
                            aria-invalid={Boolean(errors.email)}
                            aria-describedby={errors.email ? `${ids}-email-error` : undefined}
                            className={cn(INPUT, "h-14")}
                            {...register("email")}
                        />
                    </TextField>
                </div>

                {/* Topic: a radio group drawn as the design's tags, in one row that
                    scrolls sideways (as designed) with soft edges where more tags
                    hide. Native radios (visually hidden) keep arrow-key navigation
                    and form semantics. */}
                <fieldset aria-invalid={Boolean(errors.inquiryType)} aria-describedby={errors.inquiryType ? `${ids}-topic-error` : undefined} className="min-w-0">
                    <legend className={LABEL}>What do you need?</legend>
                    <TopicRow rowRef={topicRow}>
                        {FORM_INQUIRY_TYPES.map((type) => (
                            <label key={type.value} title={type.hint} data-topic={type.value} className="relative shrink-0">
                                <input type="radio" value={type.value} className="peer sr-only" {...register("inquiryType")} />
                                <span
                                    className={cn(
                                        "flex h-11 cursor-pointer items-center rounded-full border border-pf-line bg-pf-pill px-[18px] text-sm leading-[1.45] whitespace-nowrap text-pf-soft",
                                        "transition-[background-color,border-color,color,scale] duration-300 ease-(--ease-pf) active:scale-[0.97]",
                                        "hover:border-pf-edge hover:text-pf-ink",
                                        "peer-checked:border-pf-lilac peer-checked:bg-pf-blue peer-checked:text-pf-accent-ink",
                                        "peer-focus-visible:outline-2 peer-focus-visible:-outline-offset-4 peer-focus-visible:outline-white"
                                    )}
                                >
                                    {type.label}
                                </span>
                            </label>
                        ))}
                    </TopicRow>
                    <FieldError id={`${ids}-topic-error`} className="mt-2.5" errors={[errors.inquiryType]} />
                </fieldset>

                <TextField id={`${ids}-company`} label="Company or product" error={errors.company?.message}>
                    <input
                        id={`${ids}-company`}
                        autoComplete="organization"
                        placeholder="Optional"
                        maxLength={LEAD_LIMITS.companyMax}
                        aria-invalid={Boolean(errors.company)}
                        aria-describedby={errors.company ? `${ids}-company-error` : undefined}
                        className={cn(INPUT, "h-14")}
                        {...register("company")}
                    />
                </TextField>

                <TextField
                    id={`${ids}-message`}
                    label="Tell me about the project"
                    error={errors.message?.message}
                    aside={
                        <span className={cn("text-xs tabular-nums", messageLength > LEAD_LIMITS.messageMax ? "text-destructive" : "text-pf-subtle")} aria-live="polite">
                            {messageLength}/{LEAD_LIMITS.messageMax}
                        </span>
                    }
                >
                    <textarea
                        id={`${ids}-message`}
                        rows={6}
                        placeholder="Goals, timeline, and anything already decided."
                        aria-invalid={Boolean(errors.message)}
                        aria-describedby={errors.message ? `${ids}-message-error` : undefined}
                        className={cn(INPUT, "h-[168px] resize-y py-[18px]")}
                        {...register("message")}
                    />
                </TextField>

                {/* Honeypot: hidden from people and assistive tech; bots fill it. */}
                <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                    <label htmlFor="website">Website</label>
                    <input ref={honeypot} id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
                </div>

                <div className="flex flex-col items-start gap-5">
                    {formError && (
                        <p role="alert" className="pf-smooth w-full rounded-2xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
                            {formError}
                        </p>
                    )}
                    <button type="submit" disabled={submitting} className={pillClassName({ className: "w-full gap-2 disabled:opacity-70 sm:w-auto" })}>
                        {submitting && <Loader2Icon className="size-4 animate-spin" aria-hidden />}
                        {submitting ? "Sending…" : <PillLabel>{copy.submit}</PillLabel>}
                    </button>
                </div>
            </div>
        </form>
    )
}

// The tag row: scrolls sideways, and fades its edge on whichever side has
// more tags to show (none once scrolled to that end), measured on scroll and
// on resize.
function TopicRow({ rowRef, children }: { rowRef: RefObject<HTMLDivElement | null>; children: ReactNode }) {
    const [edges, setEdges] = useState({ start: false, end: false })

    useEffect(() => {
        const row = rowRef.current
        if (!row) return
        const measure = () => {
            const max = row.scrollWidth - row.clientWidth
            setEdges({ start: row.scrollLeft > 2, end: row.scrollLeft < max - 2 })
        }
        measure()
        row.addEventListener("scroll", measure, { passive: true })
        const observer = new ResizeObserver(measure)
        observer.observe(row)
        return () => {
            row.removeEventListener("scroll", measure)
            observer.disconnect()
        }
    }, [rowRef])

    const fade = `linear-gradient(90deg, ${edges.start ? "transparent" : "#000"} 0, #000 28px, #000 calc(100% - 28px), ${edges.end ? "transparent" : "#000"} 100%)`
    return (
        <div
            ref={rowRef}
            className="mt-3 flex gap-2 overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            style={{ maskImage: fade, WebkitMaskImage: fade }}
        >
            {children}
        </div>
    )
}

function TextField({ id, label, error, aside, children }: { id: string; label: string; error?: string; aside?: ReactNode; children: ReactNode }) {
    return (
        <div className="flex flex-col gap-2.5">
            <div className="flex items-baseline justify-between gap-2">
                <label htmlFor={id} className={LABEL}>
                    {label}
                </label>
                {aside}
            </div>
            {children}
            <FieldError id={`${id}-error`} errors={error ? [{ message: error }] : []} />
        </div>
    )
}

export default ContactForm
