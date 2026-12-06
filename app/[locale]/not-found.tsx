import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { BookButtons } from "@/components/ui/BookButtons";
import { ArrowIcon } from "@/components/ui/Icons";

export default async function NotFound() {
  const t = await getTranslations();
  return (
    <section className="wrap nf" aria-labelledby="nf-title">
      <p className="eyebrow">404</p>
      <h1 id="nf-title" className="display">{t("notFound.title")}</h1>
      <p className="lead">{t("notFound.lead")}</p>
      <BookButtons size="lg" />
      <div className="sg-row">
        <Link href="/" className="more-link">{t("notFound.home")} <ArrowIcon width={18} height={18} /></Link>
        <Link href="/services" className="more-link">{t("notFound.services")} <ArrowIcon width={18} height={18} /></Link>
      </div>
    </section>
  );
}
