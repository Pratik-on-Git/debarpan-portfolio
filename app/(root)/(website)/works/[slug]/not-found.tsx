import NotFoundContent from "@/components/Application/Website/portfolio/NotFoundContent"
import { WEBSITE_CONTACT, WEBSITE_HOME, WEBSITE_WORKS } from "@/routes/WebsiteRoute"

export default function ProjectNotFound() {
    return (
        <NotFoundContent
            titleLead="This case study doesn't "
            titleAccent="exist."
            description="It may still be in the works or moved. Browse the published projects or head back home."
            actions={[
                { label: "All works", href: WEBSITE_WORKS, variant: "primary" },
                { label: "Home", href: WEBSITE_HOME, variant: "ghost" },
                { label: "Contact", href: WEBSITE_CONTACT, variant: "ghost" },
            ]}
        />
    )
}
