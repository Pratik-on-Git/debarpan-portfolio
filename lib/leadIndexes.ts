// The lead collection's indexes, in one place, because two things need them:
// the schema (models/Lead.model.ts, which is what actually creates them) and
// scripts/indexes.mts, which reports on and prunes what the database really
// holds. Keeping one list means the script can never check against a stale
// copy of the truth.
//
// Relative imports only, and no model import, so Node's type stripping can
// load this directly from a script and a test (same reason as leadConfig and
// zodSchema — see the Conventions section of CLAUDE.md).

import type { LeadSort } from "./leadConfig.ts"

// Case-insensitive, accent-insensitive comparison, for the admin list's
// "Name A-Z" sort. Shared by the query and by the one index built with it:
// MongoDB will only use an index's key order to satisfy a sort when the
// query's collation matches the index's, so these must stay identical.
export const LEAD_NAME_COLLATION = { locale: "en", strength: 2 } as const

// The sort the admin list applies for each option in LEAD_SORTS. They live
// beside the indexes deliberately: a sort and the index that serves it are one
// decision, and tests/lead-indexes.test.ts checks that none of these can be
// changed without an index still covering it.
//
// Each ends in `_id` so paging is stable when several leads share a createdAt
// — without a total order, two pages of the same list can repeat or skip a
// row. That tiebreaker is also why the indexes carry `_id` in their keys.
export const LEAD_SORT_KEYS: Record<LeadSort, Record<string, 1 | -1>> = {
    newest: { createdAt: -1, _id: -1 },
    oldest: { createdAt: 1, _id: 1 },
    name: { name: 1, createdAt: -1, _id: -1 },
}

// The sorts that need the collation above. Only the by-name one does, and
// asking for a collation anywhere else costs a blocking in-memory sort — see
// the note in buildLeadQuery (lib/services/leadService.ts).
export const LEAD_COLLATED_SORTS: readonly LeadSort[] = ["name"]

export type LeadIndexSpec = {
    key: Record<string, 1 | -1>
    // Named explicitly so the collated index has a stable, readable name
    // instead of MongoDB's generated one, and so the prune step in
    // scripts/indexes.mts can match on names rather than key shapes.
    name: string
    collation?: typeof LEAD_NAME_COLLATION
    unique?: true
    // Only for the unique one: see LEAD_DUPLICATE_INDEX below.
    partialFilterExpression?: Record<string, unknown>
}

// The duplicate guard's index, and the one index here that enforces something
// rather than making a query faster. See `duplicateBucket` and `createLead` in
// lib/services/leadService.ts.
//
// Partial, so it applies only to leads that carry a bucket. Leads written
// before this existed have none, and without the filter they would all share
// the key (fingerprint, null) — two legacy leads from one sender with the same
// message would collide on the index build and the build would fail.
export const LEAD_DUPLICATE_INDEX = "lead_fingerprint_bucket_unique"

// Every sort the admin list can ask for ends in an `_id` tiebreaker, so that
// paging is stable when several leads share a createdAt. MongoDB can only skip
// the blocking in-memory SORT stage when the index covers the sort pattern in
// full, tiebreaker included — an index of {deletedAt, createdAt} does not
// satisfy a sort of {createdAt, _id}, so `_id` is part of each key here.
// Verified with explain("executionStats"): without it the winning plan is
// SORT <- FETCH <- IXSCAN, which reads every matching document before the
// limit can apply; with it the plan is LIMIT <- FETCH <- IXSCAN.
//
// The "oldest" sort is the exact reverse of these keys, which MongoDB serves
// by walking the same index backwards — it needs no index of its own.
//
// The trash view is the one list query still left with a blocking sort, and
// deliberately so: it matches `deletedAt: {$ne: null}`, and a range predicate
// on an index's leading field means the fields after it are no longer in order
// across the scan, so no index of this shape can satisfy the sort. Fixing it
// would mean a second field tracking trashed-ness purely to turn that range
// back into an equality — a schema change for one hand-visited admin page that
// holds whatever a single owner has deleted. Measured, not assumed: the plan is
// SORT <- FETCH <- IXSCAN, so it is index-filtered and only the ordering is in
// memory.
export const LEAD_INDEXES: readonly LeadIndexSpec[] = [
    // The default view: newest first, no filters.
    { key: { deletedAt: 1, createdAt: -1, _id: -1 }, name: "lead_live_recent" },
    // Read / unread filter, still date-sorted. Also what the sidebar's unread
    // count and the dashboard's unread stat count against.
    { key: { deletedAt: 1, isRead: 1, createdAt: -1, _id: -1 }, name: "lead_live_read_recent" },
    // Status filter, still date-sorted.
    { key: { deletedAt: 1, status: 1, createdAt: -1, _id: -1 }, name: "lead_live_status_recent" },
    // "Name A-Z". Built with the collation above, which is the only way a
    // case-insensitive sort can come off an index instead of out of memory.
    { key: { deletedAt: 1, name: 1, createdAt: -1, _id: -1 }, name: "lead_live_name_ci", collation: LEAD_NAME_COLLATION },
    // The duplicate guard, enforced by the database rather than by a read
    // followed by a write. A bucket is DUPLICATE_WINDOW_MS wide, so two leads
    // that land in the same bucket are always less than that window apart —
    // which is why this index can only ever reject a submission the window
    // check in the route should have caught and missed because two requests
    // raced. A genuine re-enquiry weeks later falls in a different bucket and
    // is accepted as a new lead, exactly as before.
    {
        key: { fingerprint: 1, duplicateBucket: 1 },
        name: LEAD_DUPLICATE_INDEX,
        unique: true,
        partialFilterExpression: { duplicateBucket: { $type: "number" } },
    },
    // Duplicate guard on submit: newest match for a fingerprint.
    //
    // These last two keep MongoDB's generated names rather than readable ones,
    // because they already exist under them and their keys are unchanged.
    // MongoDB refuses to create an index whose key pattern matches an existing
    // one under a different name, so renaming them here would make Mongoose's
    // autoIndex fail on every cold start until someone dropped them by hand —
    // churn on two indexes that were never the problem.
    { key: { fingerprint: 1, createdAt: -1 }, name: "fingerprint_1_createdAt_-1" },
    // Abuse trail by hashed IP.
    { key: { ipHash: 1, createdAt: -1 }, name: "ipHash_1_createdAt_-1" },
]

// Indexes MongoDB manages itself or that the schema declares inline (the
// `unique: true` on ticketId), so the prune step must leave them alone even
// though they are not in the list above.
export const LEAD_RESERVED_INDEX_NAMES: readonly string[] = ["_id_", "ticketId_1"]
