import { TypewriterText } from "@/components/typewriter-text";
import { reviewBarPercent } from "@/lib/restaurant-matcher";

interface ReviewStatsProps {
  googleRating: number | null;
  googleReviewCount: number | null;
}

export function ReviewStats({ googleRating, googleReviewCount }: ReviewStatsProps) {
  const fillPercent = reviewBarPercent(googleReviewCount);

  const level = googleRating === null ? "Lv. —" : `Lv. ${googleRating.toFixed(1)}`;
  const countLabel =
    googleReviewCount === null
      ? "No reviews yet"
      : `${googleReviewCount} ${googleReviewCount === 1 ? "review" : "reviews"}`;

  return (
    <div className="mt-6 w-full max-w-xs border border-foreground/50 bg-background/25 p-4 backdrop-blur-sm">
      <p className="font-display text-[10px] leading-relaxed text-foreground">
        <TypewriterText text={level} speed={22} />
      </p>

      <div
        role="progressbar"
        aria-label="Google reviews"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={fillPercent}
        aria-valuetext={countLabel}
        className="mt-3 h-4 w-full border-2 border-foreground/70 bg-background/50 p-[2px]"
      >
        <div
          key={`${googleRating ?? "none"}-${googleReviewCount ?? "none"}`}
          data-testid="review-healthbar-fill"
          className="healthbar-fill h-full bg-accent"
          style={{ width: `${fillPercent}%` }}
        />
      </div>

      <p className="mt-2 font-display text-[10px] leading-relaxed text-foreground">
        <TypewriterText text={countLabel} delay={350} speed={18} />
      </p>
    </div>
  );
}
