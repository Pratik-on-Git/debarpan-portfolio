import { response } from "@/lib/helperFunction"

const notFoundJson = () => response(false, 404, "Endpoint not found.", {}, { headers: { "Cache-Control": "no-store" } })

export const GET = notFoundJson
export const POST = notFoundJson
export const PUT = notFoundJson
export const PATCH = notFoundJson
export const DELETE = notFoundJson
export const OPTIONS = notFoundJson
export const HEAD = () => new Response(null, { status: 404, headers: { "Cache-Control": "no-store" } })
