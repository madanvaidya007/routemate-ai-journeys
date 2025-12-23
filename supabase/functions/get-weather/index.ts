import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Mock weather data for Indian cities (in production, use a real weather API)
const getWeatherData = (city: string) => {
  const cities: Record<string, { temp: number; condition: string; humidity: number; icon: string }> = {
    "mumbai": { temp: 32, condition: "Partly Cloudy", humidity: 75, icon: "⛅" },
    "delhi": { temp: 28, condition: "Sunny", humidity: 45, icon: "☀️" },
    "bangalore": { temp: 26, condition: "Pleasant", humidity: 60, icon: "🌤️" },
    "chennai": { temp: 34, condition: "Hot & Humid", humidity: 80, icon: "🌡️" },
    "kolkata": { temp: 30, condition: "Humid", humidity: 85, icon: "🌥️" },
    "hyderabad": { temp: 29, condition: "Clear", humidity: 55, icon: "☀️" },
    "pune": { temp: 27, condition: "Pleasant", humidity: 50, icon: "🌤️" },
    "jaipur": { temp: 35, condition: "Hot & Dry", humidity: 30, icon: "🔆" },
    "goa": { temp: 31, condition: "Beach Weather", humidity: 70, icon: "🏖️" },
    "kochi": { temp: 29, condition: "Tropical", humidity: 82, icon: "🌴" },
  };

  const cityLower = city.toLowerCase();
  const matchedCity = Object.keys(cities).find(c => cityLower.includes(c));
  
  if (matchedCity) {
    return { city, ...cities[matchedCity] };
  }

  // Default weather for unknown cities
  return {
    city,
    temp: Math.floor(Math.random() * 10) + 25,
    condition: "Variable",
    humidity: Math.floor(Math.random() * 30) + 50,
    icon: "🌡️",
  };
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { city } = await req.json();
    
    if (!city) {
      throw new Error("City is required");
    }

    const weather = getWeatherData(city);

    return new Response(JSON.stringify(weather), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("Weather error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
