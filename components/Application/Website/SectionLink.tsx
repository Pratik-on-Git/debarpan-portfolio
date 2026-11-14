"use client"

import { Suspense, type ReactNode } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"

type SectionLinkProps = { path: string; hash: string; className?: string; children: ReactNode }

// A link to a section of a page ("/designer#work") that behaves on every page:
// - already on that page → plain <a href="#work">, so Lenis glides there
//   (a <Link> would also run Next's instant hash scroll and fight the glide);
// - anywhere else → a <Link> to "/designer#work" (client navigation).
// usePathname() is request data under Cache Components, so the live version
// streams in behind Suspense; the static fallback is the <Link>.
export default function SectionLink(props: SectionLinkProps) {
    return (
        <Suspense fallback={<CrossPageLink {...props} />}>
            <LiveSectionLink {...props} />
        </Suspense>
    )
}

function LiveSectionLink(props: SectionLinkProps) {
    const pathname = usePathname()
    if (pathname !== props.path) return <CrossPageLink {...props} />
    return (
        <a href={`#${props.hash}`} className={props.className}>
            {props.children}
        </a>
    )
}

const CrossPageLink = ({ path, hash, className, children }: SectionLinkProps) => (
    <Link href={`${path}#${hash}`} className={className}>
        {children}
    </Link>
)
