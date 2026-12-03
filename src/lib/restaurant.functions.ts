
import { createServerFn } from "@tanstack/react-start";
import {
  parseRecommendationsJson,
  validateRestaurantInput,
  type RestaurantSearchInput,
  type RestaurantSearchResult,
} from "./restaurant-matcher";

export const findRestaurant = createServerFn({ method: "POST" })
  .inputValidator((input: RestaurantSearchInput) => input)
  .handler(async ({ data }): Promise<RestaurantSearchResult> => {
    const validated = validateRestaurantInput(data);

    if (!validated.ok) {
      return { status: "error", message: validated.error };
    }

    const apiKey = process.env["GEMINI_API_KEY"]?.trim();

    if (!apiKey) {
      return {
        status: "needs_api_key",
        message: "Gemini API is not configured. Add GEMINI_API_KEY to your environment variables.",
      };
    }

    const { city, restaurantType, otherRequirements } = validated.data;

    const userPrompt = [
      `City or region: ${city}`,
      `Type of restaurant: ${restaurantType}`,
      otherRequirements
        ? `Other requirements: ${otherRequirements}`
        : "Other requirements: None specified",
    ].join("\n");

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            systemInstruction: {
              parts: [
                {
                  
text: `
You are an expert restaurant selection assistant.

Your task is to identify the SINGLE best restaurant matching
the customer's requirements.

Follow these rules strictly:

1. Recommend exactly ONE restaurant, never multiple restaurants.
2. The restaurant must match ALL the customer's stated requirements.
3. Treat every requirement as mandatory, not optional.
4. Prioritize the highest Google review star rating when selecting
   between restaurants that satisfy all requirements.
5. Do not prioritize popularity, fame or personal preference over
   the Google star rating.
6. If two restaurants have the same rating, prefer the one with
   more Google reviews.
7. Never knowingly recommend a restaurant that fails a requirement.
8. Never invent restaurant names, ratings, review counts, prices
   or menu items.
9. If you cannot identify a suitable restaurant, return an empty
   recommendations array and explain why in waiterNote.
10. Be honest if you cannot verify a restaurant's Google rating.
    Never present an estimated rating as a verified Google rating.

Return valid JSON with these keys:

"waiterNote": one short friendly sentence.

"recommendations": an array containing exactly ONE object
when a suitable restaurant is found.

Each restaurant object must contain:
"name", "neighborhood", "cuisine", "priceRange",
"matchReason", "mustTry", "googleRating", "googleReviewCount".
`
                },
              ],
            },
            contents: [
              {
                role: "user",
                parts: [{ text: userPrompt }],
              },
            ],
            generationConfig: {
              responseMimeType: "application/json",
            },
          }),
        }
      );

      if (!response.ok) {
        const errorDetails = await response.text();
        console.error("Gemini restaurant search failed:", response.status, errorDetails);

        if (response.status === 401 || response.status === 403) {
          return {
            status: "error",
            message: "Your Gemini API key was rejected. Check your GEMINI_API_KEY configuration.",
          };
        }

        if (response.status === 429) {
          return {
            status: "error",
            message: "Gemini rate limit or quota reached. Check your Google AI Studio usage limits.",
          };
        }

        return {
          status: "error",
          message: "Could not reach Gemini right now. Please try again.",
        };
      }

      const payload = (await response.json()) as {
        candidates?: Array<{
          content?: {
            parts?: Array<{ text?: string }>;
          };
        }>;
      };

      const content =
        payload.candidates?.[0]?.content?.parts
          ?.map((part) => part.text ?? "")
          .join("") ?? "";

      const parsed = parseRecommendationsJson(content);

      if (!parsed) {
        return {
          status: "error",
          message: "Received an unexpected response from Gemini. Please try again.",
        };
      }

      return {
        status: "ok",
        waiterNote: parsed.waiterNote,
        recommendations: parsed.recommendations,
      };
    } catch (error) {
      console.error("Gemini restaurant search error:", error);

      return {
        status: "error",
        message: "Something went wrong while asking Gemini. Please try again.",
      };
    }
  });
