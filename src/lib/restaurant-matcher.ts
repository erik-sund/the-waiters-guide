export interface RestaurantSearchInput {
  city: string;
  restaurantType: string;
  otherRequirements: string;
}

export interface RestaurantRecommendation {
  name: string;
  neighborhood: string;
  cuisine: string;
  priceRange: string;
  matchReason: string;
  mustTry: string;
  googleRating: number | null;
  googleReviewCount: number | null;
}

export type RestaurantSearchResult =
  | { status: "ok"; waiterNote: string; recommendations: RestaurantRecommendation[] }
  | { status: "needs_api_key"; message: string }
  | { status: "error"; message: string };

export const MAX_CITY_LENGTH = 120;
export const MAX_TYPE_LENGTH = 120;
export const MAX_REQUIREMENTS_LENGTH = 1000;

export function validateRestaurantInput(
  raw: RestaurantSearchInput,
): { ok: true; data: RestaurantSearchInput } | { ok: false; error: string } {
  const city = raw.city.trim();
  const restaurantType = raw.restaurantType.trim();
  const otherRequirements = raw.otherRequirements.trim();

  if (!city) {
    return { ok: false, error: "Please enter a city or region." };
  }
  if (city.length > MAX_CITY_LENGTH) {
    return { ok: false, error: `City or region must be under ${MAX_CITY_LENGTH} characters.` };
  }
  if (!restaurantType) {
    return { ok: false, error: "Please enter a type of restaurant." };
  }
  if (restaurantType.length > MAX_TYPE_LENGTH) {
    return { ok: false, error: `Type of restaurant must be under ${MAX_TYPE_LENGTH} characters.` };
  }
  if (otherRequirements.length > MAX_REQUIREMENTS_LENGTH) {
    return {
      ok: false,
      error: `Other requirements must be under ${MAX_REQUIREMENTS_LENGTH} characters.`,
    };
  }

  return { ok: true, data: { city, restaurantType, otherRequirements } };
}

export function parseRecommendationsJson(
  content: string,
): { waiterNote: string; recommendations: RestaurantRecommendation[] } | null {
  try {
    const parsed: unknown = JSON.parse(content);
    if (!parsed || typeof parsed !== "object") return null;

    const record = parsed as Record<string, unknown>;
    const rawList = record["recommendations"];

    if (!Array.isArray(rawList)) return null;

    // No suitable restaurant found.
    if (rawList.length === 0) {
      return {
        waiterNote:
          typeof record["waiterNote"] === "string"
            ? record["waiterNote"].trim()
            : "No suitable restaurant was found.",
        recommendations: [],
      };
    }

    // Only accept the first restaurant.
    const entry = rawList[0];
    if (!entry || typeof entry !== "object") return null;

    const item = entry as Record<string, unknown>;
    const name = typeof item["name"] === "string" ? item["name"].trim() : "";

    if (!name) return null;

    const rating = item["googleRating"];
    const reviewCount = item["googleReviewCount"];

    const recommendation: RestaurantRecommendation = {
      name,
      neighborhood: typeof item["neighborhood"] === "string" ? item["neighborhood"].trim() : "",
      cuisine: typeof item["cuisine"] === "string" ? item["cuisine"].trim() : "",
      priceRange: typeof item["priceRange"] === "string" ? item["priceRange"].trim() : "",
      matchReason: typeof item["matchReason"] === "string" ? item["matchReason"].trim() : "",
      mustTry: typeof item["mustTry"] === "string" ? item["mustTry"].trim() : "",
      googleRating: typeof rating === "number" ? rating : null,
      googleReviewCount: typeof reviewCount === "number" ? reviewCount : null,
    };

    const waiterNote =
      typeof record["waiterNote"] === "string" && record["waiterNote"].trim()
        ? record["waiterNote"].trim()
        : "Here is the best match for your requirements.";

    return {
      waiterNote,
      recommendations: [recommendation],
    };
  } catch {
    return null;
  }
}

export const MIN_REVIEWS_FOR_EMPTY_BAR = 1;
export const MAX_REVIEWS_FOR_FULL_BAR = 3000;

/**
 * Maps a Google review count onto a 0-100% healthbar:
 * 1 review is empty, 3000 or more reviews is full.
 */
export function reviewBarPercent(reviewCount: number | null): number {
  if (reviewCount === null || reviewCount <= MIN_REVIEWS_FOR_EMPTY_BAR) {
    return 0;
  }

  if (reviewCount >= MAX_REVIEWS_FOR_FULL_BAR) {
    return 100;
  }

  const ratio =
    (reviewCount - MIN_REVIEWS_FOR_EMPTY_BAR) /
    (MAX_REVIEWS_FOR_FULL_BAR - MIN_REVIEWS_FOR_EMPTY_BAR);

  return Math.round(ratio * 1000) / 10;
}
