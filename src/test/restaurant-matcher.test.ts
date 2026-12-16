import { describe, expect, it } from "vitest";
import {
  MAX_CITY_LENGTH,
  parseRecommendationsJson,
  reviewBarPercent,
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

describe("reviewBarPercent", () => {
  it("is empty for one review or fewer", () => {
    expect(reviewBarPercent(1)).toBe(0);
    expect(reviewBarPercent(0)).toBe(0);
    expect(reviewBarPercent(null)).toBe(0);
  });

  it("is full at 3000 reviews and stays full above it", () => {
    expect(reviewBarPercent(3000)).toBe(100);
    expect(reviewBarPercent(5200)).toBe(100);
  });

  it("scales linearly between 1 and 3000 reviews", () => {
    expect(reviewBarPercent(1024)).toBe(34.1);
    expect(reviewBarPercent(1500)).toBe(50);
  });
});
