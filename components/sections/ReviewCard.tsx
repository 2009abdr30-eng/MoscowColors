import type { Review } from "@/lib/content";

/** A verbatim Google review. No hooks, so server pages and client components can both render it. */
export function ReviewCard({ r, localGuide, source }: { r: Review; localGuide: string; source: string }) {
  return (
    <figure className="review card">
      <span className="review-mark" aria-hidden>“</span>
      <blockquote lang="en" dir="ltr"><p>{r.text}</p></blockquote>
      <figcaption>
        <bdi className="review-name">{r.name}</bdi>
        <span className="meta">{r.localGuide ? `${localGuide} · ` : ""}<bdi>{r.when}</bdi> · {source}</span>
      </figcaption>
    </figure>
  );
}
