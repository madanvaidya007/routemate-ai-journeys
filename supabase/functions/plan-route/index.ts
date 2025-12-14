import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { origin, destination, preferences } = await req.json();
    
    if (!origin || !destination) {
      return new Response(
        JSON.stringify({ error: 'Origin and destination are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const systemPrompt = `You are an expert Indian travel route planner. Generate realistic multimodal travel routes between cities in India.

For each route, provide:
- Multiple transport segments (auto, taxi, train, flight, bus, walk)
- Realistic prices in INR based on current Indian market rates
- Accurate duration estimates
- Logical connections between segments

Pricing guidelines for India:
- Auto rickshaw: ₹15-25 per km
- Taxi/Ola/Uber: ₹12-18 per km
- Train (AC): ₹1.5-3 per km
- Train (Sleeper): ₹0.5-1 per km
- Flight: ₹3-8 per km (varies by demand)
- Bus (AC): ₹1-2 per km
- Bus (Non-AC): ₹0.5-1 per km

Respond ONLY with valid JSON in this exact format:
{
  "routes": [
    {
      "id": 1,
      "origin": "Origin City",
      "destination": "Destination City",
      "recommended": true,
      "totalDuration": "Xh Ym",
      "totalPrice": 0000,
      "rating": 4.5,
      "segments": [
        {
          "mode": "auto|taxi|train|flight|bus|walk",
          "from": "Starting Point",
          "to": "Ending Point",
          "duration": "Xh Ym",
          "price": 000
        }
      ]
    }
  ]
}

Generate 3 route options:
1. Best value (balance of time and cost) - mark as recommended
2. Fastest option (usually includes flight)
3. Most economical (cheapest, may take longer)`;

    const userPrompt = `Plan travel routes from ${origin} to ${destination} in India.${
      preferences ? ` User preferences: ${preferences}` : ''
    }`;

    console.log("Calling Lovable AI for route planning:", { origin, destination });

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again later." }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI credits exhausted. Please add more credits." }),
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    
    if (!content) {
      throw new Error("No content in AI response");
    }

    console.log("AI response received:", content.substring(0, 200));

    // Parse JSON from response (handle markdown code blocks)
    let routesData;
    try {
      const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
      const jsonString = jsonMatch ? jsonMatch[1].trim() : content.trim();
      routesData = JSON.parse(jsonString);
    } catch (parseError) {
      console.error("Failed to parse AI response:", parseError);
      throw new Error("Failed to parse route data from AI");
    }

    return new Response(JSON.stringify(routesData), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error("Error in plan-route function:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
