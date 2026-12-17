import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState, type FormEvent } from "react";
import { Info } from "lucide-react";
import restaurantBg from "@/assets/restaurant-bg.jpg";
import pixelWaiter from "@/assets/pixel-waiter.png";
import { BillMode } from "@/components/bill-mode";
import { ReviewStats } from "@/components/review-stats";
import { TypewriterText } from "@/components/typewriter-text";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  MAX_CITY_LENGTH,
  MAX_REQUIREMENTS_LENGTH,
  MAX_TYPE_LENGTH,
  validateRestaurantInput,
  type RestaurantSearchResult,
} from "@/lib/restaurant-matcher";
import { findRestaurant } from "@/lib/restaurant.functions";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "The Waiter's Guide — AI Restaurant Finder" },
      {
        name: "description",
        content:
          "Tell our pixel-art waiter your city, cuisine, and preferences to discover the ideal restaurant.",
      },
      { property: "og:title", content: "The Waiter's Guide — AI Restaurant Finder" },
      {
        property: "og:description",
        content:
          "Tell our pixel-art waiter your city, cuisine, and preferences to discover the ideal restaurant.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

export function Index() {
  const [city, setCity] = useState("");
  const [restaurantType, setRestaurantType] = useState("");
  const [otherRequirements, setOtherRequirements] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [result, setResult] = useState<RestaurantSearchResult | null>(null);
  const [isBillMode, setIsBillMode] = useState(false);

  const runSearch = useServerFn(findRestaurant);

  const topPick = result?.status === "ok" ? result.recommendations[0] : undefined;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const checked = validateRestaurantInput({ city, restaurantType, otherRequirements });
    if (!checked.ok) {
      setValidationError(checked.error);
      return;
    }

    setValidationError(null);
    setIsSearching(true);
    try {
      const response = await runSearch({ data: checked.data });
      setResult(response);
    } catch {
      setResult({
        status: "error",
        message: "Could not complete your request. Please try again.",
      });
    } finally {
      setIsSearching(false);
    }
  }

  return (
    <main className="relative flex min-h-screen w-full items-center justify-center overflow-x-hidden px-4 py-8 text-foreground sm:px-8 lg:px-12">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <img
          src={restaurantBg}
          alt=""
          className="h-full w-full scale-105 object-cover blur-[5px]"
        />
        <div className="bistro-scrim absolute inset-0" />
      </div>

      <div className={isBillMode ? "mx-auto w-full max-w-6xl" : "mx-auto w-full max-w-5xl"}>
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
          <h1 className="text-center font-display text-2xl leading-relaxed tracking-wide text-foreground sm:text-3xl lg:text-4xl">
            the waiter's guide
          </h1>

          <Dialog>
            <DialogTrigger asChild>
              <button
                type="button"
                aria-label="About the waiter's guide"
                className="inline-flex items-center justify-center rounded-full p-1 text-foreground transition-opacity hover:opacity-75 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-foreground"
              >
                <Info className="h-5 w-5 sm:h-6 sm:w-6 lg:h-7 lg:w-7" aria-hidden="true" />
              </button>
            </DialogTrigger>

            <DialogContent className="max-w-md rounded-none border border-foreground/50 bg-background/85 p-6 text-foreground backdrop-blur-md sm:rounded-none">
              <DialogHeader>
                <DialogTitle className="font-display text-[10px] leading-relaxed tracking-wide text-foreground">
                  the waiter's guide
                </DialogTitle>
              </DialogHeader>
              <DialogDescription className="text-sm leading-relaxed text-foreground">
                <TypewriterText
                  text="the waiter's guide is an AI restaurant finder based on your criterias. It uses Google Gemini API and Google reviews to find the most optimal choice for you."
                  delay={150}
                  speed={14}
                />
              </DialogDescription>
            </DialogContent>
          </Dialog>
        </div>

        <nav aria-label="Display mode" className="mb-10 mt-5 flex justify-center">
          <Button
            type="button"
            variant="outline"
            aria-pressed={isBillMode}
            onClick={() => setIsBillMode((current) => !current)}
            className="h-10 rounded-none border-foreground/60 bg-background/20 px-5 font-display text-[10px] tracking-wide text-foreground shadow-none backdrop-blur-sm hover:bg-foreground/10 hover:text-foreground"
          >
            {isBillMode ? "ENTER DEFAULT MODE" : "ENTER BILL MODE"}
          </Button>
        </nav>

        {isBillMode ? (
          <BillMode
            city={city}
            restaurantType={restaurantType}
            otherRequirements={otherRequirements}
            validationError={validationError}
            isSearching={isSearching}
            result={result}
            onCityChange={setCity}
            onRestaurantTypeChange={setRestaurantType}
            onOtherRequirementsChange={setOtherRequirements}
            onSubmit={handleSubmit}
          />
        ) : (
          <div className="grid w-full grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="flex flex-col items-center justify-end lg:col-span-5 lg:col-start-1 lg:row-start-1">
              <img
                src={pixelWaiter}
                alt="Pixel-art waiter facing you, ready to take your restaurant preferences"
                className="pixel-art w-56 max-w-full select-none sm:w-64 lg:w-80"
              />
            </div>

            <section
              className="w-full text-foreground lg:col-span-7 lg:col-start-6 lg:row-start-1"
              aria-label="Restaurant preferences"
            >
              <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                <div className="space-y-2">
                  <Label
                    htmlFor="city-input"
                    className="min-h-5 font-display text-[10px] leading-relaxed tracking-wide text-foreground"
                  >
                    <TypewriterText text="enter a city or region:" delay={150} />
                  </Label>
                  <Input
                    id="city-input"
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    maxLength={MAX_CITY_LENGTH}
                    placeholder="e.g. Lisbon, Kyoto, Brooklyn..."
                    className="h-10 rounded-none border-foreground/60 bg-background/25 text-foreground shadow-none backdrop-blur-sm placeholder:text-foreground/45 focus-visible:ring-foreground"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="type-input"
                    className="min-h-5 font-display text-[10px] leading-relaxed tracking-wide text-foreground"
                  >
                    <TypewriterText text="type of restaurant:" delay={400} />
                  </Label>
                  <Input
                    id="type-input"
                    type="text"
                    value={restaurantType}
                    onChange={(e) => setRestaurantType(e.target.value)}
                    maxLength={MAX_TYPE_LENGTH}
                    placeholder="e.g. cozy Italian trattoria, omakase, tapas bar..."
                    className="h-10 rounded-none border-foreground/60 bg-background/25 text-foreground shadow-none backdrop-blur-sm placeholder:text-foreground/45 focus-visible:ring-foreground"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="requirements-input"
                    className="min-h-5 font-display text-[10px] leading-relaxed tracking-wide text-foreground"
                  >
                    <TypewriterText text="other requirements:" delay={650} />
                  </Label>
                  <Textarea
                    id="requirements-input"
                    value={otherRequirements}
                    onChange={(e) => setOtherRequirements(e.target.value)}
                    maxLength={MAX_REQUIREMENTS_LENGTH}
                    rows={5}
                    placeholder="Budget, dietary preferences, outdoor seating, romantic lighting, kid-friendly..."
                    className="min-h-32 resize-y rounded-none border-foreground/60 bg-background/25 text-foreground shadow-none backdrop-blur-sm placeholder:text-foreground/45 focus-visible:ring-foreground"
                  />
                </div>

                {validationError && (
                  <p role="alert" className="text-sm font-medium text-foreground">
                    <TypewriterText text={validationError} speed={20} />
                  </p>
                )}

                <Button
                  type="submit"
                  variant="outline"
                  disabled={isSearching}
                  className="h-11 w-full rounded-none border-foreground/70 bg-transparent font-display text-[10px] tracking-wide text-foreground shadow-none hover:bg-foreground/10 hover:text-foreground sm:w-auto"
                >
                  <TypewriterText
                    text={isSearching ? "Finding your match..." : "Find my restaurant"}
                    delay={900}
                    speed={38}
                  />
                </Button>
              </form>
            </section>

            {result && (
              <div
                className="w-full border-t border-foreground/50 pt-6 lg:col-span-7 lg:col-start-6 lg:row-start-2"
                aria-live="polite"
              >
                {result.status === "needs_api_key" && (
                  <div className="border border-foreground/50 bg-background/25 p-4 text-sm text-foreground backdrop-blur-sm">
                    <p className="font-display text-[10px] leading-relaxed">
                      <TypewriterText text="OpenAI API key needed" speed={24} />
                    </p>
                    <p className="mt-3 text-foreground">
                      <TypewriterText text={result.message} speed={12} />
                    </p>
                  </div>
                )}

                {result.status === "error" && (
                  <p
                    role="alert"
                    className="border border-foreground/50 bg-background/25 p-4 text-sm text-foreground backdrop-blur-sm"
                  >
                    <TypewriterText text={result.message} speed={16} />
                  </p>
                )}

                {result.status === "ok" && (
                  <p className="text-base italic text-foreground">
                    <TypewriterText text={`“${result.waiterNote}”`} speed={16} />
                  </p>
                )}
              </div>
            )}

            {topPick && (
              <ol
                className="w-full space-y-4 lg:col-span-7 lg:col-start-6 lg:row-start-3"
                aria-live="polite"
              >
                <li className="border border-foreground/40 bg-background/25 p-4 backdrop-blur-sm">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="font-display text-xs leading-relaxed text-foreground">
                      <TypewriterText text={`1. ${topPick.name}`} speed={22} />
                    </h2>
                    {topPick.priceRange && (
                      <span className="text-xs font-medium text-foreground">
                        <TypewriterText text={topPick.priceRange} speed={22} />
                      </span>
                    )}
                  </div>
                  {(topPick.cuisine || topPick.neighborhood) && (
                    <p className="mt-2 text-xs font-medium text-foreground">
                      <TypewriterText
                        text={[topPick.cuisine, topPick.neighborhood].filter(Boolean).join(" · ")}
                        speed={16}
                      />
                    </p>
                  )}
                  {topPick.matchReason && (
                    <p className="mt-3 text-sm text-foreground">
                      <TypewriterText text={topPick.matchReason} speed={10} />
                    </p>
                  )}
                  {topPick.mustTry && (
                    <p className="mt-2 text-xs text-foreground">
                      <TypewriterText text={`Must try: ${topPick.mustTry}`} speed={14} />
                    </p>
                  )}
                </li>
              </ol>
            )}

            {topPick && (
              <div className="flex w-full justify-center lg:col-span-5 lg:col-start-1 lg:row-start-3 lg:translate-x-6 lg:justify-end">
                <ReviewStats
                  googleRating={topPick.googleRating}
                  googleReviewCount={topPick.googleReviewCount}
                />
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
