import { StarIcon } from "./Icons";

/** Five stars, decorative (the reviews shown are all 5-star sentiment). */
export function Stars() {
  return (
    <span className="stars" aria-hidden>
      {[0, 1, 2, 3, 4].map((i) => <StarIcon key={i} />)}
    </span>
  );
}
