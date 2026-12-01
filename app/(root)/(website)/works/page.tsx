import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Artwork from "@/components/Application/Website/designer/Artwork";
import ContactCta from "@/components/Application/Website/portfolio/ContactCta";
import { ChevronLink } from "@/components/Application/Website/portfolio/Pill";
import RevealLines from "@/components/Application/Website/portfolio/RevealLines";
import {
  CARD,
  PAGE_FRAME,
} from "@/components/Application/Website/portfolio/Section";
import {
  EYEBROW,
  SECTION_LEAD,
} from "@/components/Application/Website/portfolio/SectionHeader";
import SpotlightGroup from "@/components/Application/Website/portfolio/SpotlightGroup";
import type { ArtMotif, ArtTone } from "@/lib/content/designer";
import { DESIGNER_CONTENT } from "@/lib/content/designer";
import { caseStudyHref, PROJECTS, type Project } from "@/lib/content/projects";
import { revealDelay, STAGGER_MS } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { WEBSITE_WORKS } from "@/routes/WebsiteRoute";

const TITLE = "Works";
const DESCRIPTION =
  "Every project, from mobile products to websites — the ones with a case study open in full, the rest are on their way.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: WEBSITE_WORKS },
  openGraph: { title: TITLE, description: DESCRIPTION, url: WEBSITE_WORKS },
};

// A project without its own artwork yet draws one of the design's halftone
// motifs instead, so the grid never has a hole. The pair is picked from the
// project's place in the list, which keeps neighbouring cards distinct and
// stays the same between builds.
const FALLBACK_MOTIFS: ArtMotif[] = ["rings", "pinwheel", "chevron", "loop"];
const FALLBACK_TONES: ArtTone[] = ["blue", "amber", "teal", "violet", "pink"];

// The Works index: every entry of lib/content/projects.ts, in the same order
// as the home gallery and the "Next project" chain. It's generated from that
// list, so a new project is still only a content entry — no page to edit.
// Static (nothing here reads request data); the cards fade up in turn and
// carry the cursor glow.
export default function WorksPage() {
  return (
    <>
      <section
        className={cn(PAGE_FRAME, "pt-12 pb-10 sm:pt-20 sm:pb-16 lg:pt-28")}
      >
        <p data-intro="up" className={EYEBROW}>
          Selected work
        </p>
        <RevealLines
          as="h1"
          mode="intro"
          lines={[
            "Every project,",
            <span key="accent" className="pf-text-gradient pb-[0.08em]">
              in full.
            </span>,
          ]}
          className="mt-5 text-[clamp(2.75rem,6vw,4.75rem)] leading-[1.02] font-medium tracking-[-0.04em] text-pf-ink"
        />
        <p
          data-intro="up"
          style={revealDelay(220)}
          className={cn(SECTION_LEAD, "mt-6 max-w-[620px] text-pretty")}
        >
          {DESCRIPTION}
        </p>
      </section>

      <SpotlightGroup
        className={cn(
          PAGE_FRAME,
          "grid gap-6 pb-24 sm:pb-32 lg:grid-cols-2 lg:gap-8",
        )}
      >
        {PROJECTS.map((project, index) => (
          <ProjectCard key={project.slug} project={project} index={index} />
        ))}
      </SpotlightGroup>

      <ContactCta
        source="designer"
        title={DESIGNER_CONTENT.cta.title}
        accent={DESIGNER_CONTENT.cta.accent}
        lead={DESIGNER_CONTENT.cta.lead}
        label={DESIGNER_CONTENT.cta.label}
      />
    </>
  );
}

// One card: the project's artwork above its name, platform line and a
// "View case study" affordance. A project whose study exists makes the whole
// card one link (stretched over it, with the chevron drawn as decoration so
// the card is announced once); one without a study keeps ChevronLink's
// dimmed "coming soon" state, so the grid never holds a dead link.
//
// `data-reveal` and `data-spotlight` both own the element's `transition`, so
// the reveal sits on a wrapper and the glow on the card itself.
function ProjectCard({ project, index }: { project: Project; index: number }) {
  const href = caseStudyHref(project.slug);

  return (
    <div data-reveal="lift" style={revealDelay(index * STAGGER_MS)}>
      <article
        data-spotlight=""
        className={cn(
          CARD,
          "group relative flex h-full flex-col overflow-hidden rounded-[28px] sm:rounded-[36px]",
        )}
      >
        <div
          aria-hidden
          className="relative aspect-1180/740 overflow-hidden bg-pf-panel"
        >
          <div className="pf-settle absolute inset-0">
            {project.art ? (
              <Image
                src={project.art.src}
                alt=""
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover transition-[scale] duration-[1400ms] ease-(--ease-pf) group-hover:scale-105"
              />
            ) : (
              <Artwork
                art={{
                  motif: FALLBACK_MOTIFS[index % FALLBACK_MOTIFS.length],
                  tone: FALLBACK_TONES[index % FALLBACK_TONES.length],
                }}
                id={`works-${project.slug}`}
                sizes="(min-width: 1024px) 50vw, 100vw"
                grain={3}
                className="size-full transition-[scale] duration-[1400ms] ease-(--ease-pf) group-hover:scale-105"
              />
            )}
          </div>
        </div>

        <div className="flex flex-1 flex-col items-start gap-3 p-7 sm:p-10">
          <h2 className="text-[clamp(1.75rem,3vw,2.25rem)] leading-[1.1] font-medium tracking-[-0.03em] text-pf-ink">
            {href ? (
              // Stretched link: the card is one target, but only the
              // name is in the accessibility tree.
              <Link
                href={href}
                className="after:absolute after:inset-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pf-lilac"
              >
                {project.name}
              </Link>
            ) : (
              project.name
            )}
          </h2>
          <p className="text-base leading-[1.45] tracking-[-0.015em] text-pf-muted sm:text-lg">
            {project.tag}
          </p>
          <span className="mt-auto pt-4">
            {href ? (
              <span
                aria-hidden
                className="group/chev inline-flex items-center gap-1 text-lg tracking-[-0.015em] text-pf-lilac"
              >
                View case study{" "}
                <span className="transition-transform group-hover:translate-x-0.5">
                  ›
                </span>
              </span>
            ) : (
              <ChevronLink>View case study</ChevronLink>
            )}
          </span>
        </div>
      </article>
    </div>
  );
}
