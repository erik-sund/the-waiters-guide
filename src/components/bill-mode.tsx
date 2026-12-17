import { type FormEvent } from "react";
import pixelWaiter from "@/assets/pixel-waiter.png";
import { TypewriterText } from "@/components/typewriter-text";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import {
  MAX_CITY_LENGTH,
  MAX_REQUIREMENTS_LENGTH,
  MAX_TYPE_LENGTH,
  reviewBarPercent,
  type RestaurantSearchResult,
} from "@/lib/restaurant-matcher";

interface BillReviewStatsProps {
  googleRating: number | null;
  googleReviewCount: number | null;
}

export const BILL_REVIEW_STATS_HELP =
  "The star shows this restaurant's Google rating, and the bar indicates how many reviews have been left.";

export function BillReviewStats({ googleRating, googleReviewCount }: BillReviewStatsProps) {
  const fillPercent = reviewBarPercent(googleReviewCount);
  const rating = googleRating === null ? "—" : googleRating.toFixed(1);
  const countLabel =
    googleReviewCount === null
      ? "No reviews yet"
      : `${googleReviewCount} ${googleReviewCount === 1 ? "review" : "reviews"}`;

  return (
    <TooltipProvider delayDuration={150}>
      <Tooltip>
        <TooltipTrigger asChild>
          <div
            tabIndex={0}
            className="bill-circle w-full cursor-help px-6 py-4 text-center text-bill-ink focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-bill-stamp"
          >
            <p
              aria-label={`Google rating: ${rating} out of 5 stars`}
              className="font-hand text-3xl font-semibold leading-none"
            >
              ★ {rating}
            </p>
            <div
              role="progressbar"
              aria-label="Google reviews"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={fillPercent}
              aria-valuetext={countLabel}
              className="mx-auto mt-3 h-2.5 w-full max-w-56 border border-bill-ink/70 bg-bill-paper p-[1px]"
            >
              <div
                key={`${googleRating ?? "none"}-${googleReviewCount ?? "none"}`}
                data-testid="bill-review-healthbar-fill"
                className="healthbar-fill h-full bg-bill-stamp"
                style={{ width: `${fillPercent}%` }}
              />
            </div>
            <p className="mt-2 font-hand text-xl leading-tight text-bill-ink-muted">{countLabel}</p>
          </div>
        </TooltipTrigger>
        <TooltipContent
          side="top"
          sideOffset={10}
          className="max-w-xs rounded-none border border-bill-ink/40 bg-bill-paper p-3 font-hand text-lg leading-snug text-bill-ink shadow-lg"
        >
          {BILL_REVIEW_STATS_HELP}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

interface BillModeProps {
  city: string;
  restaurantType: string;
  otherRequirements: string;
  validationError: string | null;
  isSearching: boolean;
  result: RestaurantSearchResult | null;
  onCityChange: (value: string) => void;
  onRestaurantTypeChange: (value: string) => void;
  onOtherRequirementsChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export function BillMode({
  city,
  restaurantType,
  otherRequirements,
  validationError,
  isSearching,
  result,
  onCityChange,
  onRestaurantTypeChange,
  onOtherRequirementsChange,
  onSubmit,
}: BillModeProps) {
  const topPick = result?.status === "ok" ? result.recommendations[0] : undefined;

  return (
    <section
      aria-label="Bill mode restaurant finder"
      data-testid="bill-mode"
      className="bill-holder mx-auto grid w-full max-w-6xl gap-5 p-3 sm:p-5 md:grid-cols-2 md:gap-7 md:p-6"
    >
      <div aria-hidden="true" className="bill-spine" />

      <div className="bill-page bill-page-left">
        <div className="bill-paper relative z-10 flex h-full min-h-[27rem] flex-col items-center p-6 text-center sm:p-8 md:min-h-[37rem]">
          <div className="w-full border-b border-bill-ink/30 pb-3 font-hand text-bill-ink-muted">
            <p className="text-2xl font-semibold text-bill-ink">the waiter's guide</p>
            <p className="mt-1 text-lg">your personal recommendation</p>
          </div>

          <div className="waiter-stamp my-auto px-5 py-5 text-bill-stamp">
            <img
              src={pixelWaiter}
              alt="Pixel-art waiter stamped on the bill paper"
              width={1104}
              height={1472}
              className="waiter-stamp-image mx-auto w-40 max-w-full select-none sm:w-48"
            />
            <p className="mt-3 font-hand text-3xl font-semibold leading-none">at your service</p>
          </div>

          <div className="w-full border-t border-dashed border-bill-ink/40 pt-3 font-hand text-lg text-bill-ink-muted">
            <div className="flex items-center justify-between gap-4">
              <span>GUEST CHECK</span>
              <span>No. 001</span>
            </div>
            <p className="mt-2 text-xl text-bill-ink">Good food, thoughtfully chosen.</p>
          </div>
        </div>
      </div>

      <div className="bill-page bill-page-right">
        <div className="bill-paper relative z-10 min-h-full p-6 text-bill-ink sm:p-8">
          <div className="mb-6 text-center font-hand">
            <p className="text-3xl font-semibold leading-none">your order</p>
            <p className="mt-2 text-xl text-bill-ink-muted">Tell us what you're craving.</p>
          </div>

          <form onSubmit={onSubmit} className="space-y-5" noValidate>
            <div className="space-y-1">
              <Label htmlFor="city-input" className="font-hand text-2xl text-bill-ink">
                enter a city or region:
              </Label>
              <Input
                id="city-input"
                type="text"
                value={city}
                onChange={(event) => onCityChange(event.target.value)}
                maxLength={MAX_CITY_LENGTH}
                placeholder="e.g. Lisbon, Kyoto, Brooklyn..."
                className="h-10 rounded-none border-0 border-b border-bill-ink/50 bg-transparent px-0 font-hand text-2xl text-bill-ink md:text-2xl shadow-none placeholder:text-bill-ink-muted/65 focus-visible:ring-bill-stamp"
                required
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="type-input" className="font-hand text-2xl text-bill-ink">
                type of restaurant:
              </Label>
              <Input
                id="type-input"
                type="text"
                value={restaurantType}
                onChange={(event) => onRestaurantTypeChange(event.target.value)}
                maxLength={MAX_TYPE_LENGTH}
                placeholder="e.g. cozy Italian trattoria, omakase, tapas bar..."
                className="h-10 rounded-none border-0 border-b border-bill-ink/50 bg-transparent px-0 font-hand text-2xl text-bill-ink md:text-2xl shadow-none placeholder:text-bill-ink-muted/65 focus-visible:ring-bill-stamp"
                required
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="requirements-input" className="font-hand text-2xl text-bill-ink">
                other requirements:
              </Label>
              <Textarea
                id="requirements-input"
                value={otherRequirements}
                onChange={(event) => onOtherRequirementsChange(event.target.value)}
                maxLength={MAX_REQUIREMENTS_LENGTH}
                rows={4}
                placeholder="Budget, dietary preferences, outdoor seating, romantic lighting, kid-friendly..."
                className="min-h-28 resize-y rounded-none border-0 border-b border-bill-ink/50 bg-transparent px-0 font-hand text-2xl leading-snug text-bill-ink md:text-2xl shadow-none placeholder:text-bill-ink-muted/65 focus-visible:ring-bill-stamp"
              />
            </div>

            {validationError && (
              <p role="alert" className="font-hand text-xl font-semibold text-bill-stamp">
                {validationError}
              </p>
            )}

            <div className="pt-1 text-center">
              <Button
                type="submit"
                variant="outline"
                disabled={isSearching}
                className="h-auto rounded-full border-2 border-bill-stamp/70 bg-transparent px-7 py-1.5 font-hand text-2xl font-semibold text-bill-stamp shadow-none hover:-rotate-1 hover:bg-bill-stamp/10 hover:text-bill-stamp"
              >
                {isSearching ? "Finding your match..." : "Find my restaurant"}
              </Button>
            </div>
          </form>

          {result && (
            <div
              aria-live="polite"
              className="mt-7 border-t border-dashed border-bill-ink/40 pt-5 font-hand"
            >
              {result.status === "needs_api_key" && (
                <div className="bill-circle px-5 py-4 text-center">
                  <p className="text-2xl font-semibold text-bill-stamp">API key needed</p>
                  <p className="mt-2 text-xl leading-snug text-bill-ink">{result.message}</p>
                </div>
              )}

              {result.status === "error" && (
                <p
                  role="alert"
                  className="bill-circle px-5 py-4 text-center text-xl leading-snug text-bill-stamp"
                >
                  {result.message}
                </p>
              )}

              {result.status === "ok" && (
                <p className="bill-circle px-5 py-3 text-center text-2xl leading-snug text-bill-ink">
                  <TypewriterText text={`“${result.waiterNote}”`} speed={16} />
                </p>
              )}
            </div>
          )}

          {topPick && (
            <article
              aria-label="Your restaurant recommendation"
              className="mt-5 space-y-4 font-hand"
            >
              <div className="bill-circle -rotate-1 px-5 py-3 text-center">
                <h2 className="text-3xl font-semibold leading-tight text-bill-stamp">
                  <TypewriterText text={topPick.name} speed={22} />
                </h2>
              </div>

              {topPick.priceRange && (
                <p className="bill-circle ml-auto w-fit rotate-1 px-5 py-1.5 text-xl font-semibold">
                  <TypewriterText text={topPick.priceRange} speed={22} />
                </p>
              )}

              {(topPick.cuisine || topPick.neighborhood) && (
                <p className="bill-circle px-5 py-2 text-center text-xl font-semibold">
                  <TypewriterText
                    text={[topPick.cuisine, topPick.neighborhood].filter(Boolean).join(" · ")}
                    speed={16}
                  />
                </p>
              )}

              {topPick.matchReason && (
                <p className="bill-circle rotate-1 px-6 py-4 text-2xl leading-snug">
                  <TypewriterText text={topPick.matchReason} speed={10} />
                </p>
              )}

              {topPick.mustTry && (
                <p className="bill-circle -rotate-1 px-6 py-3 text-xl leading-snug">
                  <TypewriterText text={`Must try: ${topPick.mustTry}`} speed={14} />
                </p>
              )}

              <BillReviewStats
                googleRating={topPick.googleRating}
                googleReviewCount={topPick.googleReviewCount}
              />
            </article>
          )}
        </div>
      </div>
    </section>
  );
}
