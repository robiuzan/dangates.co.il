import { Container } from "@/components/ui/Container";
import { trustStats } from "@/lib/content";
import { HoursText } from "@/components/ui/HoursText";

export function TrustBar() {
  return (
    <div className="border-y border-hairline bg-paper">
      <Container>
        <dl className="grid grid-cols-2 gap-y-8 py-8 sm:grid-cols-4">
          {trustStats.map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col-reverse px-2 text-start sm:border-s sm:border-hairline sm:px-6 sm:first:border-s-0"
            >
              <dt className="type-caption mt-1 text-ink-mute">
                <HoursText text={stat.label} />
              </dt>
              <dd className="font-heading text-[1.75rem] leading-tight font-semibold text-secondary-900">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </Container>
    </div>
  );
}
