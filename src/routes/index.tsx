import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState, type FormEvent } from "react";
import restaurantBg from "@/assets/restaurant-bg.jpg";
import pixelWaiter from "@/assets/pixel-waiter.png";
import { Button } from "@/components/ui/button";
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
      { title: "Maître — AI Restaurant Finder" },
      {
        name: "description",
        content: "Tell our pixel-art waiter your city, cuisine, and preferences to discover the ideal restaurant.",
      },
      { property: "og:title", content: "Maître — AI Restaurant Finder" },
      {
        property: "og:description",
        content: "Tell our pixel-art waiter your city, cuisine, and preferences to discover the ideal restaurant.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [city, setCity] = useState("");
  const [restaurantType, setRestaurantType] = useState("");
  const [otherRequirements, setOtherRequirements] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [result, setResult] = useState<RestaurantSearchResult | null>(null);

  const runSearch = useServerFn(findRestaurant);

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
    <main className="relative flex min-h-screen w-full items-center justify-center overflow-x-hidden px-4 py-8 sm:px-8 lg:px-12">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <img
          src={restaurantBg}
          alt=""
          className="h-full w-full scale-105 object-cover blur-[5px]"
        />
        <div className="bistro-scrim absolute inset-0" />
      </div>

      <div className="mx-auto grid w-full max-w-5xl grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="flex flex-col items-center justify-end lg:col-span-5">
          <img
            src={pixelWaiter}
            alt="Pixel-art waiter facing you, ready to take your restaurant preferences"
            className="pixel-art w-56 max-w-full select-none sm:w-64 lg:w-80"
          />
        </div>

        <section className="bistro-panel w-full rounded-2xl border border-border/70 p-6 sm:p-8 lg:col-span-7">
          <header className="mb-6">
            <h1 className="font-display text-3xl font-semibold tracking-tight text-card-foreground sm:text-4xl">
              Maître
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Tell me what you are in the mood for and I will find the perfect table.
            </p>
          </header>

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="city-input" className="text-sm font-medium text-card-foreground">
                enter a city or region:
              </Label>
              <Input
                id="city-input"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                maxLength={MAX_CITY_LENGTH}
                placeholder="e.g. Lisbon, Kyoto, Brooklyn..."
                className="h-9 bg-card text-card-foreground"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="type-input" className="text-sm font-medium text-card-foreground">
                type of restaurant:
              </Label>
              <Input
                id="type-input"
                type="text"
                value={restaurantType}
                onChange={(e) => setRestaurantType(e.target.value)}
                maxLength={MAX_TYPE_LENGTH}
                placeholder="e.g. cozy Italian trattoria, omakase, tapas bar..."
                className="h-9 bg-card text-card-foreground"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="requirements-input" className="text-sm font-medium text-card-foreground">
                other requirements:
              </Label>
              <Textarea
                id="requirements-input"
                value={otherRequirements}
                onChange={(e) => setOtherRequirements(e.target.value)}
                maxLength={MAX_REQUIREMENTS_LENGTH}
                rows={5}
                placeholder="Budget, dietary preferences, outdoor seating, romantic lighting, kid-friendly..."
                className="min-h-32 resize-y bg-card text-card-foreground"
              />
            </div>

            {validationError && (
              <p role="alert" className="text-sm font-medium text-destructive">
                {validationError}
              </p>
            )}

            <Button type="submit" disabled={isSearching} className="w-full sm:w-auto">
              {isSearching ? "Finding your match..." : "Find my restaurant"}
            </Button>
          </form>

          {result && (
            <div className="mt-6 border-t border-border pt-5" aria-live="polite">
              {result.status === "needs_api_key" && (
                <div className="rounded-lg border border-accent/60 bg-secondary/70 p-4 text-sm text-secondary-foreground">
                  <p className="font-medium">OpenAI API key needed</p>
                  <p className="mt-1 text-muted-foreground">{result.message}</p>
                </div>
              )}

              {result.status === "error" && (
                <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
                  {result.message}
                </p>
              )}

              {result.status === "ok" && (
                <div className="space-y-4">
                  <p className="font-display text-base italic text-card-foreground">
                    “{result.waiterNote}”
                  </p>
                  <ol className="space-y-3">
                    {result.recommendations.map((place, index) => (
                      <li
                        key={`${place.name}-${index}`}
                        className="rounded-xl border border-border bg-secondary/50 p-4"
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h2 className="font-display text-lg font-semibold text-card-foreground">
                            {index + 1}. {place.name}
                          </h2>
                          {place.priceRange && (
                            <span className="text-xs font-medium text-muted-foreground">
                              {place.priceRange}
                            </span>
                          )}
                        </div>
                        {(place.cuisine || place.neighborhood) && (
                          <p className="mt-0.5 text-xs font-medium text-muted-foreground">
                            {[place.cuisine, place.neighborhood].filter(Boolean).join(" · ")}
                          </p>
                        )}
                        {place.matchReason && (
                          <p className="mt-2 text-sm text-card-foreground">{place.matchReason}</p>
                        )}
                        {place.mustTry && (
                          <p className="mt-1.5 text-xs text-muted-foreground">
                            Must try: <span className="font-medium text-card-foreground">{place.mustTry}</span>
                          </p>
                        )}
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
