import Link from "next/link";
import {
  ArrowUpDown,
  Blinds,
  Building2,
  Car,
  ChevronLeft,
  DoorClosed,
  DoorOpen,
  MoveHorizontal,
  type LucideIcon,
} from "lucide-react";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { serviceCards, servicesGridCopy, type IconName } from "@/lib/content";

const iconMap: Record<IconName, LucideIcon> = {
  MoveHorizontal,
  DoorOpen,
  ArrowUpDown,
  Car,
  DoorClosed,
  Blinds,
  Building2,
};

export function ServicesGrid() {
  return (
    <Section id="services" tone="paper-2">
      <SectionHeading
        eyebrow={servicesGridCopy.eyebrow}
        title={servicesGridCopy.title}
        subtitle={servicesGridCopy.subtitle}
      />

      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {serviceCards.map((card, i) => {
          const Icon = iconMap[card.icon];
          return (
            <Reveal key={card.slug} delay={(i % 4) * 0.05}>
              <Link
                href={`/services/${card.slug}`}
                className="group flex h-full flex-col rounded-2xl border border-hairline bg-paper p-6"
              >
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-secondary-50 text-secondary">
                  <Icon className="h-6 w-6" aria-hidden />
                </span>
                <h3 className="mt-4 font-heading text-lg font-bold text-secondary-900">
                  {card.name}
                </h3>
                <p className="mt-0.5 text-xs font-medium text-primary-700">
                  {card.tagline}
                </p>
                <p className="mt-2 flex-1 text-sm text-ink-mute">{card.description}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-secondary group-hover:gap-2">
                  {servicesGridCopy.moreLabel}
                  <ChevronLeft className="h-4 w-4" aria-hidden />
                </span>
              </Link>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}
