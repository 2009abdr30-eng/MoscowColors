import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { type Service, t as tr } from "@/lib/content";
import { ServiceMedia } from "@/components/visual/ServiceMedia";
import { ArrowIcon } from "@/components/ui/Icons";

export function ServiceCard({ service, locale, index = 0 }: { service: Service; locale: Locale; index?: number }) {
  return (
    <Link
      href={`/services/${service.slug}`}
      className="svc-card card card-link"
      style={{ ["--i" as string]: index }}
    >
      <div className="svc-media zoom">
        <ServiceMedia service={service} locale={locale} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 45vw, 90vw" />
      </div>
      <div className="svc-body">
        <h3 className="h3">{tr(service.name, locale)}</h3>
        <p className="meta">{tr(service.summary, locale)}</p>
        <ArrowIcon className="svc-arrow" width={18} height={18} />
      </div>
    </Link>
  );
}
