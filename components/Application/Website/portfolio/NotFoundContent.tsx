import StatusView, { type StatusAction } from "./StatusView"

type NotFoundContentProps = {
    titleLead?: string
    titleAccent?: string
    description?: string
    actions?: StatusAction[]
}

export default function NotFoundContent({ titleLead, titleAccent, description, actions }: NotFoundContentProps = {}) {
    return (
        <StatusView
            status={404}
            titleLead={titleLead}
            titleAccent={titleAccent}
            description={description}
            actions={actions}
        />
    )
}
