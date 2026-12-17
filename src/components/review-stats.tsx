import { TypewriterText } from "@/components/typewriter-text";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { reviewBarPercent } from "@/lib/restaurant-matcher";

interface ReviewStatsProps {
  googleRating: number | null;
  googleReviewCount: number | null;
}

export const REVIEW_STATS_HELP =
  "The level (Lvl.) shows how many Google review stars this restaurant has, and the healthbar indicates how many reviews has been left";

export function ReviewStats({ googleRating, googleReviewCount }: ReviewStatsProps) {
  const fillPercent = reviewBarPercent(googleReviewCount);

  const level = googleRating === null ? "Lvl. —" : `Lvl. ${googleRating.toFixed(1)}`;
  const countLabel =
  googleReviewCount === null
    ? "No reviews yet"
    : googleReviewCount >= 1000
      ? "1000+ reviews"
      : `${googleReviewCount} ${googleReviewCount === 1 ? "review" : "reviews"}`;


  return (
    <TooltipProvider delayDuration={150}>
      <Tooltip>
        <TooltipTrigger asChild>
          <div
            tabIndex={0}
            className="w-full max-w-[11rem] cursor-help border border-foreground/50 bg-background/25 p-3 backdrop-blur-sm focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-foreground"
          >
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
              className="mt-2 h-3 w-full border-2 border-foreground/70 bg-background/50 p-[2px]"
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
        </TooltipTrigger>

        <TooltipContent
          side="top"
          sideOffset={8}
          className="max-w-xs rounded-none border border-foreground/50 bg-background/85 p-3 text-xs leading-relaxed text-foreground backdrop-blur-md"
        >
          {REVIEW_STATS_HELP}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
