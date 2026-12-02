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

    const apiKey = process.env["OPENAI_API_KEY"]?.trim();
    if (!apiKey) {
      return {
        status: "needs_api_key",
        message:
          "OpenAI API is not configured yet. Add your OPENAI_API_KEY in Project Settings → Secrets, and I will match the best restaurants for your request.",
      };
    }

    const { city, restaurantType, otherRequirements } = validated.data;
    const userPrompt = [
      `City or region: ${city}`,
      `Type of restaurant: ${restaurantType}`,
      otherRequirements ? `Other requirements: ${otherRequirements}` : "Other requirements: None specified",
    ].join("\n");

    try {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          response_format: { type: "json_object" },
          messages: [
            {
              role: "system",
              content:
                'You are a knowledgeable, warm restaurant concierge. Given a city or region, type of restaurant, and other requirements, recommend 3 real, well-regarded restaurants ranked best match first. Return valid JSON with keys "waiterNote" (1 short friendly sentence) and "recommendations" (array of 3 objects with keys: "name", "neighborhood", "cuisine", "priceRange", "matchReason", "mustTry").',
            },
            { role: "user", content: userPrompt },
          ],
        }),
      });

      if (!response.ok) {
        console.error("OpenAI restaurant search failed:", response.status);
        if (response.status === 401) {
          return {
            status: "error",
            message: "Your OpenAI API key was rejected. Please check OPENAI_API_KEY in Project Settings → Secrets.",
          };
        }
        if (response.status === 429) {
          return {
            status: "error",
            message: "OpenAI rate limit or quota reached. Please try again shortly.",
          };
        }
        return {
          status: "error",
          message: "Could not reach OpenAI right now. Please try again in a moment.",
        };
      }

      const payload = (await response.json()) as {
        choices?: Array<{ message?: { content?: string | null } }>;
      };
      const content = payload.choices?.[0]?.message?.content ?? "";
      const parsed = parseRecommendationsJson(content);
      if (!parsed) {
        return {
          status: "error",
          message: "Received an unexpected response from OpenAI. Please try again.",
        };
      }

      return {
        status: "ok",
        waiterNote: parsed.waiterNote,
        recommendations: parsed.recommendations,
      };
    } catch (error) {
      console.error("OpenAI restaurant search error:", error);
      return {
        status: "error",
        message: "Something went wrong while asking OpenAI. Please try again.",
      };
    }
  });