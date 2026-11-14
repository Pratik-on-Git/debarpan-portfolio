"use client"

import { useEffect, useRef, useState } from "react"
import { useSearchParams } from "next/navigation"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { CheckCircle2Icon, CopyIcon, Loader2Icon } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { NativeSelect } from "@/components/ui/native-select"
import { Textarea } from "@/components/ui/textarea"
import { ApiError, apiFetch } from "@/lib/apiClient"
import { INQUIRY_TYPES, LEAD_LIMITS, SOURCE_DEFAULT_TYPE, isLeadSource, type LeadSource } from "@/lib/leadConfig"
import { leadFormSchema, type LeadFormInput, type LeadFormValues } from "@/lib/zodSchema"

const DRAFT_KEY = "dp:contact-draft"
const EMPTY: LeadFormInput = { name: "", email: "", phone: "", inquiryType: "" as LeadFormInput["inquiryType"], message: "" }

type Draft = Partial<Record<keyof LeadFormInput, string>>

const readDraft = (): Draft | null => {
    try {
        const raw = sessionStorage.getItem(DRAFT_KEY)
        return raw ? (JSON.parse(raw) as Draft) : null
    } catch {
        return null
    }
}

const ContactForm = () => {
    const searchParams = useSearchParams()
    const forParam = searchParams.get("for")
    const source: LeadSource | undefined = isLeadSource(forParam) ? forParam : undefined

    const [submitting, setSubmitting] = useState(false)
    const [formError, setFormError] = useState<string | null>(null)
    const [ticketId, setTicketId] = useState<string | null>(null)
    // Measured with performance.now(): a duration, immune to device clock skew.
    const openedAt = useRef(0)
    const honeypot = useRef<HTMLInputElement>(null)

    const form = useForm<LeadFormInput, unknown, LeadFormValues>({
        resolver: zodResolver(leadFormSchema),
        defaultValues: EMPTY,
        mode: "onTouched",
    })
    const { register, handleSubmit, formState, control, reset, setError, setValue, getValues } = form
    const messageLength = (useWatch({ control, name: "message" }) ?? "").length

    // Restore an unsent draft (accidental reload / back button), then let the
    // page the visitor came from pre-select the topic if they hadn't chosen one.
    useEffect(() => {
        openedAt.current = performance.now()
        const draft = readDraft()
        if (draft) reset({ ...EMPTY, ...draft } as LeadFormInput)
        if (source && !getValues("inquiryType") && SOURCE_DEFAULT_TYPE[source]) {
            setValue("inquiryType", SOURCE_DEFAULT_TYPE[source] as LeadFormInput["inquiryType"])
        }
    }, [source, reset, setValue, getValues])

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
                    if (field in EMPTY) setError(field as keyof LeadFormInput, { message }, { shouldFocus: true })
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
            <div className="flex flex-col items-start gap-5 rounded-[28px] border border-pf-line bg-pf-card p-6 sm:rounded-[40px] sm:p-10" role="status">
                <CheckCircle2Icon className="size-8 text-pf-lilac" aria-hidden />
                <div>
                    <h2 className="text-2xl font-semibold tracking-tight">Message received.</h2>
                    <p className="mt-2 text-muted-foreground">Thanks for reaching out — you&apos;ll hear back by email soon.</p>
                </div>
                <div className="flex items-center gap-2 rounded-lg bg-muted px-3 py-2">
                    <span className="text-sm text-muted-foreground">Reference</span>
                    <span className="font-mono text-sm font-semibold">{ticketId}</span>
                    <button
                        type="button"
                        className="ml-1 rounded p-1 text-muted-foreground hover:text-foreground"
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
                <Button
                    variant="outline"
                    onClick={() => {
                        setTicketId(null)
                        openedAt.current = performance.now()
                    }}
                >
                    Send another message
                </Button>
            </div>
        )
    }

    return (
        <form onSubmit={(event) => handleSubmit(onSubmit)(event)} noValidate className="rounded-[28px] border border-pf-line bg-pf-card p-6 sm:rounded-[40px] sm:p-10" aria-busy={submitting}>
            <FieldGroup className="gap-5">
                <div className="grid gap-5 sm:grid-cols-2">
                    <Field data-invalid={Boolean(formState.errors.name)}>
                        <FieldLabel htmlFor="name">Name</FieldLabel>
                        <Input id="name" autoComplete="name" maxLength={LEAD_LIMITS.nameMax} aria-invalid={Boolean(formState.errors.name)} {...register("name")} />
                        <FieldError errors={[formState.errors.name]} />
                    </Field>
                    <Field data-invalid={Boolean(formState.errors.email)}>
                        <FieldLabel htmlFor="email">Email</FieldLabel>
                        <Input
                            id="email"
                            type="email"
                            inputMode="email"
                            autoComplete="email"
                            maxLength={LEAD_LIMITS.emailMax}
                            aria-invalid={Boolean(formState.errors.email)}
                            {...register("email")}
                        />
                        <FieldError errors={[formState.errors.email]} />
                    </Field>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                    <Field data-invalid={Boolean(formState.errors.phone)}>
                        <FieldLabel htmlFor="phone">
                            Phone <span className="font-normal text-muted-foreground">(optional)</span>
                        </FieldLabel>
                        <Input
                            id="phone"
                            type="tel"
                            inputMode="tel"
                            autoComplete="tel"
                            maxLength={LEAD_LIMITS.phoneMax}
                            aria-invalid={Boolean(formState.errors.phone)}
                            {...register("phone")}
                        />
                        <FieldError errors={[formState.errors.phone]} />
                    </Field>
                    <Field data-invalid={Boolean(formState.errors.inquiryType)}>
                        <FieldLabel htmlFor="inquiryType">What&apos;s this about?</FieldLabel>
                        <NativeSelect id="inquiryType" aria-invalid={Boolean(formState.errors.inquiryType)} {...register("inquiryType")}>
                            <option value="" disabled>
                                Choose one…
                            </option>
                            {INQUIRY_TYPES.map((type) => (
                                <option key={type.value} value={type.value}>
                                    {type.label}
                                </option>
                            ))}
                        </NativeSelect>
                        <FieldError errors={[formState.errors.inquiryType]} />
                    </Field>
                </div>

                <Field data-invalid={Boolean(formState.errors.message)}>
                    <div className="flex items-baseline justify-between gap-2">
                        <FieldLabel htmlFor="message">Message</FieldLabel>
                        <span
                            className={messageLength > LEAD_LIMITS.messageMax ? "text-xs text-destructive" : "text-xs text-muted-foreground"}
                            aria-live="polite"
                        >
                            {messageLength}/{LEAD_LIMITS.messageMax}
                        </span>
                    </div>
                    <Textarea
                        id="message"
                        rows={6}
                        className="min-h-36"
                        placeholder="What are you working on? Timeline, budget, dates, links…"
                        aria-invalid={Boolean(formState.errors.message)}
                        {...register("message")}
                    />
                    <FieldError errors={[formState.errors.message]} />
                </Field>

                {/* Honeypot: hidden from people and assistive tech; bots fill it. */}
                <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                    <label htmlFor="website">Website</label>
                    <input ref={honeypot} id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
                </div>

                {formError && (
                    <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
                        {formError}
                    </p>
                )}

                <Button type="submit" size="lg" disabled={submitting} className="h-14 w-full rounded-full pf-button-gradient text-base text-pf-cream hover:brightness-110 sm:w-auto sm:px-[50px]">
                    {submitting && <Loader2Icon className="animate-spin" aria-hidden />}
                    {submitting ? "Sending…" : "Send message"}
                </Button>
            </FieldGroup>
        </form>
    )
}

export default ContactForm
