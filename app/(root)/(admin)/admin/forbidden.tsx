import { ShieldAlertIcon } from "lucide-react"
import AdminEmptyState from "@/components/Application/Admin/AdminEmptyState"
import { ADMIN_DASHBOARD } from "@/routes/AdminPanelRoute"

export default function AdminForbidden() {
    return (
        <div className="rounded-xl border border-border bg-background">
            <AdminEmptyState
                icon={ShieldAlertIcon}
                statusCode={403}
                tone="danger"
                title="Access denied"
                description="You don't have permission to access this admin section."
                action={{ href: ADMIN_DASHBOARD, label: "Back to dashboard" }}
            />
        </div>
    )
}
