import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import tokens from "@/design/tokens.json";
import { pageMeta } from "@/lib/meta";
import { BookButtons } from "@/components/ui/BookButtons";
import { OfficialLine } from "@/components/ui/OfficialLine";
import { BrandArt } from "@/components/visual/BrandArt";
import { Wordmark } from "@/components/brand/Wordmark";
import { logoFor } from "@/lib/content";
import { GlassControls } from "@/components/layout/GlassControls";
import { ArrowIcon } from "@/components/ui/Icons";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  return pageMeta({ locale, path: "/styleguide", key: "styleguide", og: "home", noindex: true });
}

/** Internal reference (noindex): palette, type, buttons, glass. Not linked from the site. */
export default async function Styleguide({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const palette = Object.entries((tokens as { palette: Record<string, string> }).palette);
  return (
    <div className="wrap" style={{ paddingTop: "calc(var(--nav-h) + 72px)", paddingBottom: 96 }}>
      <div className="stack">
        <p className="eyebrow">Styleguide</p>
        <h1 className="display">Moscow Colors <em>system</em></h1>
        <p className="lead">Tokens come from design/tokens.json. Every text pair is contrast-checked at build (qa/contrast-report.txt).</p>

        <h2 className="h2">Palette</h2>
        <div className="sg-swatches">
          {palette.map(([name, hex]) => (
            <div key={name} className="sg-swatch">
              <i style={{ background: hex }} />
              <p><strong>{name}</strong><br /><span className="tnum">{hex}</span></p>
            </div>
          ))}
        </div>

        <h2 className="h2">Type</h2>
        <p className="display">Display <em>italic</em></p>
        <p className="h1">Heading one</p>
        <p className="h2">Heading two</p>
        <p className="h3">Heading three</p>
        <p className="lead">Lead paragraph for introductions and section summaries.</p>
        <p className="body">Body copy, held to about 65 characters a line for comfortable reading.</p>
        <p className="meta">Meta text for captions and secondary details.</p>

        <h2 className="h2">Actions</h2>
        <BookButtons size="lg" />
        <div className="sg-row">
          <button type="button" className="btn btn-outline">Outline <ArrowIcon /></button>
          <button type="button" className="chip" aria-pressed="true">Chip on</button>
          <button type="button" className="chip" aria-pressed="false">Chip off</button>
          <span className="tag">Tag</span>
        </div>
        <OfficialLine />

        <h2 className="h2">Glass</h2>
        <div className="sg-glass">
          <BrandArt variant="mesh-blush" />
          <div className="glass glass-thick" style={{ position: "relative", padding: 28, borderRadius: 28 }}>
            <Wordmark logo={logoFor()} />
          </div>
        </div>
        <GlassControls />
      </div>
    </div>
  );
}
