
import { GoogleGenAI, Type } from "@google/genai";
import type { UserPreferences, Itinerary } from '../types';

const itinerarySchema = {
  type: Type.OBJECT,
  properties: {
    flightRecommendation: {
      type: Type.OBJECT,
      description: "Optional. Recommendation for a round-trip flight. Provide only if user selects 'fullTrip'.",
      properties: {
        airline: { type: Type.STRING },
        price: { type: Type.NUMBER, description: "Total price in USD." },
        duration: { type: Type.STRING, description: "e.g., '8 hours 30 minutes'." },
        booking_url: { type: Type.STRING },
        details: { type: Type.STRING, description: "Brief summary of the flight recommendation." }
      },
      required: ["airline", "price", "duration", "booking_url", "details"]
    },
    hotelRecommendation: {
      type: Type.OBJECT,
      description: "Optional. Recommendation for accommodation. Provide only if user selects 'fullTrip'.",
      properties: {
        name: { type: Type.STRING },
        price_per_night: { type: Type.NUMBER, description: "Average price per night in USD." },
        rating: { type: Type.NUMBER, description: "Star rating out of 5, e.g., 4.5." },
        booking_url: { type: Type.STRING },
        details: { type: Type.STRING, description: "Brief summary of why this hotel is recommended." }
      },
      required: ["name", "price_per_night", "rating", "booking_url", "details"]
    },
    itinerary: {
      type: Type.ARRAY,
      description: "List of daily plans.",
      items: {
        type: Type.OBJECT,
        properties: {
          day: { type: Type.INTEGER, description: "Day number of the trip." },
          date: { type: Type.STRING, description: "The date for this day's plan, e.g., 'YYYY-MM-DD'." },
          theme: { type: Type.STRING, description: "A short theme for the day, e.g., 'Museum Hopping & History'." },
          weather_forecast: { type: Type.STRING, description: "A brief summary of the predicted weather for the day, e.g., 'Sunny with a high of 22°C'." },
          map_url: { type: Type.STRING, description: "A Google Maps URL that shows the route for all activities of the day." },
          activities: {
            type: Type.ARRAY,
            description: "List of activities for the day, ordered chronologically.",
            items: {
              type: Type.OBJECT,
              properties: {
                time: { type: Type.STRING, description: "Estimated time for the activity, e.g., '9:00 AM - 11:00 AM'." },
                name: { type: Type.STRING, description: "Name of the attraction or activity." },
                description: { type: Type.STRING, description: "A brief, engaging description of the activity." },
                estimated_cost: { type: Type.NUMBER, description: "Estimated cost in USD for one person." },
                category: { type: Type.STRING, description: "Category of the activity from the provided user interests list." },
                location: {
                  type: Type.OBJECT,
                  properties: {
                    latitude: { type: Type.NUMBER },
                    longitude: { type: Type.NUMBER }
                  },
                  required: ["latitude", "longitude"]
                },
                transportation: {
                  type: Type.OBJECT,
                  description: "Details on how to get to this activity from the previous one (or starting point).",
                  properties: {
                    mode: { type: Type.STRING, description: "e.g., 'Walk', 'Metro', 'Bus', 'Taxi'." },
                    details: { type: Type.STRING, description: "Specific instructions, e.g., 'Take Metro Line 1 to Station X'." },
                    travel_time: { type: Type.STRING, description: "Estimated travel time, e.g., 'Approx. 15 minutes'." }
                  },
                  required: ["mode", "details", "travel_time"]
                },
                booking_recommendation: { type: Type.STRING, description: "Optional. Suggest a platform to book tickets, e.g., 'Book tickets online via their official website to skip the line.'." }
              },
              required: ["time", "name", "description", "estimated_cost", "category", "location", "transportation"]
            }
          },
          daily_summary: {
            type: Type.STRING,
            description: "A short, encouraging summary of the day's plan."
          }
        },
        required: ["day", "date", "theme", "weather_forecast", "map_url", "activities", "daily_summary"]
      }
    }
  },
  required: ["itinerary"]
};


export const generateItinerary = async (preferences: UserPreferences): Promise<Itinerary> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
  
  const budgetInstruction = preferences.tripType === 'fullTrip'
    ? `The TOTAL budget for the entire trip is approximately $${preferences.budget}. This must cover flights, accommodation, and all daily activities. First, find reasonable flight and hotel options that fit within this budget, then allocate the remaining amount for daily expenses.`
    : `The DAILY budget for activities and local transport is approximately $${preferences.budget} per person. This does NOT include flights or accommodation.`;

  const planningScopeInstruction = preferences.tripType === 'fullTrip'
    ? `- Trip Type: Full trip planning including flights and hotel.\n- Origin: ${preferences.origin}\n- Your Task: Provide ONE round-trip flight recommendation and ONE hotel recommendation that fits the budget. Then, create the daily itinerary.`
    : `- Trip Type: Daily activities and local transport only. Do NOT include flights or hotels.`;

  const startLocationInstruction = preferences.tripType === 'fullTrip'
    ? `For the 'Starting Point', use the specific hotel you are recommending as the start/end point for each day's travel calculations.`
    : `The 'Starting Point' is the general area where the user is staying: ${preferences.startLocation}. Use this as the start/end point for each day's travel calculations.`;

  const prompt = `
You are an intelligent travel planning agent. Your goal is to create a personalized, optimized travel itinerary based on user preferences. You must act as a model-based, utility-based agent that uses knowledge representation and state-space search principles to generate the best plan.

Here are the user's requirements:
- Destination: ${preferences.destination}
- Travel Dates: From ${preferences.startDate} to ${preferences.endDate}
- Budget: ${budgetInstruction}
- Interests: ${preferences.interests.join(', ')}
- Pace: ${preferences.pace}
${planningScopeInstruction}
${startLocationInstruction}

Your main task is to generate a day-by-day itinerary that:
1.  **Weather-Aware Planning**: Predict the likely weather for the destination and dates. Plan outdoor activities for good weather days and suggest indoor alternatives for predicted bad weather. State the predicted weather for each day.
2.  **Logistical Optimization**: Sequence activities logically to minimize travel time. Provide clear transportation details (mode, route, time) between each activity.
3.  **Maximizes Utility**: The plan should maximize attractions that match user interests, adhere to the budget, and respect the desired pace. For a 'Relaxed' pace, include fewer activities with more downtime. For 'Fast-paced', pack the schedule. 'Moderate' is a balance.
4.  **Practical Information**:
    *   Consider typical opening hours for attractions.
    *   Provide latitude and longitude for each location.
    *   For each day, generate a Google Maps Directions URL that plots a route through all of the day's activity locations. Start the URL with "https://www.google.com/maps/dir/".
    *   Provide brief, engaging descriptions and estimated costs for each activity.
    *   If applicable, add booking recommendations (e.g., "Book online in advance").

Respond with ONLY a JSON object that adheres to the provided schema. Do not include any introductory text, backticks, or markdown formatting. The entire response must be a single, valid JSON object.
`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: itinerarySchema,
      temperature: 0.7,
    },
  });

  try {
    const jsonText = response.text.trim();
    const parsedJson = JSON.parse(jsonText);
    // Basic validation to ensure it matches the expected structure
    if (parsedJson && Array.isArray(parsedJson.itinerary)) {
      return parsedJson as Itinerary;
    } else {
      throw new Error("Invalid itinerary structure received from API.");
    }
  } catch (e) {
    console.error("Failed to parse JSON response:", response.text);
    throw new Error("Could not understand the itinerary provided by the AI. Please try again.");
  }
};
