import mongoose, { type InferSchemaType, type Model, type Types } from "mongoose"
import { LEAD_INDEXES } from "@/lib/leadIndexes"
import { INQUIRY_TYPE_VALUES, LEAD_LIMITS, LEAD_SOURCES, LEAD_STATUS_VALUES } from "@/lib/leadConfig"

// A contact-form submission. Soft delete: `deletedAt` null = live, set = in
// trash; permanent deletion removes the document (only from trash).
const leadSchema = new mongoose.Schema(
    {
        // Human reference shown to the owner and in emails (DP-XXXXXXXX).
        ticketId: { type: String, required: true, unique: true },

        name: { type: String, required: true, trim: true, maxlength: LEAD_LIMITS.nameMax },
        email: { type: String, required: true, lowercase: true, trim: true, maxlength: LEAD_LIMITS.emailMax },
        phone: { type: String, trim: true, default: "", maxlength: LEAD_LIMITS.phoneMax },
        // Company or product the enquiry is for (optional).
        company: { type: String, trim: true, default: "", maxlength: LEAD_LIMITS.companyMax },
        inquiryType: { type: String, enum: INQUIRY_TYPE_VALUES, required: true },
        message: { type: String, required: true, maxlength: LEAD_LIMITS.messageMax },
        // Which portfolio page sent them (designer / rapper / contact).
        source: { type: String, enum: [...LEAD_SOURCES, ""], default: "" },

        status: { type: String, enum: LEAD_STATUS_VALUES, default: "new" },
        statusHistory: {
            type: [{ _id: false, status: { type: String, enum: LEAD_STATUS_VALUES }, at: Date }],
            default: [],
        },
        adminNotes: { type: String, default: "", maxlength: LEAD_LIMITS.notesMax },
        isRead: { type: Boolean, default: false },
        readAt: { type: Date, default: null },

        // Duplicate guard: hash of email + normalised message.
        fingerprint: { type: String, required: true },
        // Which DUPLICATE_WINDOW_MS-wide bucket this lead was created in.
        // Together with `fingerprint` it carries a unique index, which is what
        // actually stops a double submission (see `duplicateBucket` in
        // lib/services/leadService.ts). Leads written before this existed have
        // no bucket, and the index is partial so it leaves them alone.
        duplicateBucket: { type: Number },
        // Abuse trail without storing the raw IP.
        ipHash: { type: String, default: "" },
        userAgent: { type: String, default: "", maxlength: 300 },

        // Outcome of the "new lead" email to the owner (best effort).
        notifiedAt: { type: Date, default: null },
        notifyError: { type: String, default: "" },

        deletedAt: { type: Date, default: null },
    },
    { timestamps: true }
)

// Declared in lib/leadIndexes.ts so that scripts/indexes.mts can report on
// the same list. Mongoose's autoIndex (on by default) creates anything missing
// the first time the model is used; it never drops what the list no longer
// contains, which is what `npm run indexes -- sync` is for.
for (const spec of LEAD_INDEXES) {
    leadSchema.index(spec.key, {
        name: spec.name,
        ...(spec.collation ? { collation: spec.collation } : {}),
        ...(spec.unique ? { unique: true } : {}),
        ...(spec.partialFilterExpression ? { partialFilterExpression: spec.partialFilterExpression } : {}),
    })
}

export type Lead = InferSchemaType<typeof leadSchema> & { _id: Types.ObjectId; createdAt: Date; updatedAt: Date }

const LeadModel = (mongoose.models.Lead as Model<Lead>) || mongoose.model<Lead>("Lead", leadSchema, "leads")
export default LeadModel
