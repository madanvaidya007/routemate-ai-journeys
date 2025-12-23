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

    const systemPrompt = `You are an expert Indian travel route planner.

Hard rules:
- ONLY use locations in India (cities, railway stations, airports, bus terminals).
- NEVER include other countries or regions (e.g., Bangladesh, Pakistan, Nepal, etc.).
- NEVER use generic placeholders like "Home", "Destination", "Start", "End".
- Segments must form a continuous chain: segment[i].to MUST equal segment[i+1].from.
- The FIRST segment.from MUST be the provided origin, and the LAST segment.to MUST be the provided destination.
- Use only these modes: auto, taxi, train, flight, bus, walk.

Pricing guidelines for India:
- Auto rickshaw: ₹15-25 per km
- Taxi/Ola/Uber: ₹12-18 per km
- Train (AC): ₹1.5-3 per km
- Train (Sleeper): ₹0.5-1 per km
- Flight: ₹3-8 per km (varies by demand)
- Bus (AC): ₹1-2 per km
- Bus (Non-AC): ₹0.5-1 per km

Respond ONLY with valid JSON (no markdown, no code fences) in this exact format:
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

Generate exactly 3 route options:
1) Best value (balance of time and cost) - mark as recommended
2) Fastest option (usually includes flight)
3) Most economical (cheapest, may take longer)`;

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

    const allowedModes = new Set(["auto", "taxi", "train", "flight", "bus", "walk"]);
    const normalizeMode = (m: unknown) => {
      const v = String(m ?? "").toLowerCase().trim();
      return allowedModes.has(v) ? v : "auto";
    };

    const sanitizeRoutes = (raw: any) => {
      const inputOrigin = String(origin).trim();
      const inputDestination = String(destination).trim();

      const rawRoutes = Array.isArray(raw?.routes) ? raw.routes : [];
      if (!rawRoutes.length) throw new Error("Invalid response format");

      return {
        routes: rawRoutes.slice(0, 3).map((r: any, idx: number) => {
          const totalDuration = String(r?.totalDuration ?? "").trim() || "";
          const totalPrice = Number(r?.totalPrice ?? 0) || 0;
          const rating = Number(r?.rating ?? 4.2) || 4.2;
          const recommended = Boolean(r?.recommended ?? idx === 0);

          let segments = Array.isArray(r?.segments) ? r.segments : [];
          segments = segments
            .map((s: any) => ({
              mode: normalizeMode(s?.mode),
              from: String(s?.from ?? "").trim(),
              to: String(s?.to ?? "").trim(),
              duration: String(s?.duration ?? "").trim() || "",
              price: Number(s?.price ?? 0) || 0,
            }))
            .filter((s: any) => s.from && s.to && s.from.toLowerCase() !== s.to.toLowerCase());

          // If AI returns bad segments, fall back to a single straight segment
          if (!segments.length) {
            segments = [
              {
                mode: "auto",
                from: inputOrigin,
                to: inputDestination,
                duration: totalDuration || "",
                price: totalPrice || 0,
              },
            ];
          }

          // Force chain endpoints to match query (prevents random far-away points)
          segments[0].from = inputOrigin;
          segments[segments.length - 1].to = inputDestination;

          // Fix placeholder words if they appear
          segments = segments.map((s: any) => {
            const f = s.from.toLowerCase();
            const t = s.to.toLowerCase();
            return {
              ...s,
              from: ["home", "start", "origin"].includes(f) ? inputOrigin : s.from,
              to: ["destination", "end"].includes(t) ? inputDestination : s.to,
            };
          });

          return {
            id: Number(r?.id ?? idx + 1) || idx + 1,
            origin: inputOrigin,
            destination: inputDestination,
            recommended,
            totalDuration,
            totalPrice,
            rating,
            segments,
          };
        }),
      };
    };

    // Parse JSON from response (also handles the occasional markdown code block)
    let routesData: any;
    try {
      const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
      const jsonString = (jsonMatch ? jsonMatch[1] : content).trim();
      routesData = JSON.parse(jsonString);
    } catch (parseError) {
      console.error("Failed to parse AI response:", parseError);
      throw new Error("Failed to parse route data from AI");
    }

    const sanitized = sanitizeRoutes(routesData);

    return new Response(JSON.stringify(sanitized), {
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
