import { describe, expect, it } from "vitest";
import {
  MAX_CITY_LENGTH,
  parseRecommendationsJson,
  validateRestaurantInput,
} from "@/lib/restaurant-matcher";

describe("validateRestaurantInput", () => {
  it("rejects empty or whitespace-only city", () => {
    const res = validateRestaurantInput({
      city: "   ",
      restaurantType: "Italian",
      otherRequirements: "",
    });
    expect(res.ok).toBe(false);
  });

  it("rejects empty or whitespace-only restaurant type", () => {
    const res = validateRestaurantInput({
      city: "Stockholm",
      restaurantType: " ",
      otherRequirements: "",
    });
    expect(res.ok).toBe(false);
  });

  it("rejects city exceeding max length", () => {
    const res = validateRestaurantInput({
      city: "a".repeat(MAX_CITY_LENGTH + 1),
      restaurantType: "Bistro",
      otherRequirements: "",
    });
    expect(res.ok).toBe(false);
  });

  it("trims and accepts valid inputs with optional requirements", () => {
    const res = validateRestaurantInput({
      city: "  Lisbon ",
      restaurantType: " Seafood ",
      otherRequirements: " Outdoor seating, quiet ",
    });
    expect(res).toEqual({
      ok: true,
      data: {
        city: "Lisbon",
        restaurantType: "Seafood",
        otherRequirements: "Outdoor seating, quiet",
      },
    });
  });
});

describe("parseRecommendationsJson", () => {
  it("parses valid structured recommendations", () => {
    const parsed = parseRecommendationsJson(
      JSON.stringify({
        waiterNote: "Splendid choices await.",
        recommendations: [
          {
            name: "Cervejaria Ramiro",
            neighborhood: "Intendente",
            cuisine: "Portuguese Seafood",
            priceRange: "$$$",
            matchReason: "Iconic shellfish spot in Lisbon.",
            mustTry: "Garlic tiger prawns",
          },
        ],
      }),
    );
    expect(parsed?.waiterNote).toBe("Splendid choices await.");
    expect(parsed?.recommendations).toHaveLength(1);
    expect(parsed?.recommendations[0]?.name).toBe("Cervejaria Ramiro");
  });

  it("returns null for malformed JSON", () => {
    expect(parseRecommendationsJson("not json")).toBeNull();
  });

  it("falls back to a note with no recommendations when the list is empty", () => {
    const parsed = parseRecommendationsJson(JSON.stringify({ recommendations: [] }));

    expect(parsed?.recommendations).toEqual([]);
    expect(parsed?.waiterNote).toBe("No suitable restaurant was found.");
  });
});