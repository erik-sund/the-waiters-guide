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
    if (!Array.isArray(rawList) || rawList.length === 0) return null;

    const recommendations: RestaurantRecommendation[] = [];
    for (const item of rawList) {
      if (!item || typeof item !== "object") continue;
      const entry = item as Record<string, unknown>;
      const name = typeof entry["name"] === "string" ? entry["name"].trim() : "";
      if (!name) continue;
      recommendations.push({
        name,
        neighborhood: typeof entry["neighborhood"] === "string" ? entry["neighborhood"].trim() : "",
        cuisine: typeof entry["cuisine"] === "string" ? entry["cuisine"].trim() : "",
        priceRange: typeof entry["priceRange"] === "string" ? entry["priceRange"].trim() : "",
        matchReason: typeof entry["matchReason"] === "string" ? entry["matchReason"].trim() : "",
        mustTry: typeof entry["mustTry"] === "string" ? entry["mustTry"].trim() : "",
      });
    }

    if (recommendations.length === 0) return null;
    const waiterNote =
      typeof record["waiterNote"] === "string" && record["waiterNote"].trim()
        ? record["waiterNote"].trim()
        : "Here are my finest recommendations for you.";

    return { waiterNote, recommendations };
  } catch {
    return null;
  }
}