import { LockKeyholeIcon } from "lucide-react"
import AdminEmptyState from "@/components/Application/Admin/AdminEmptyState"
import { AUTH_LOGIN } from "@/routes/WebsiteRoute"

export default function AdminUnauthorized() {
    return (
        <div className="rounded-xl border border-border bg-background">
            <AdminEmptyState
                icon={LockKeyholeIcon}
                statusCode={401}
                tone="danger"
                title="Sign in required"
                description="Your session is missing or has expired. Sign in again to continue."
                action={{ href: AUTH_LOGIN, label: "Sign in" }}
            />
        </div>
    )
}
