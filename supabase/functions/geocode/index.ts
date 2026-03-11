import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Common Indian city coordinates for quick lookup
const cityCoordinates: Record<string, [number, number]> = {
  // Metro cities
  'mumbai': [72.8777, 19.0760],
  'delhi': [77.2090, 28.6139],
  'bangalore': [77.5946, 12.9716],
  'bengaluru': [77.5946, 12.9716],
  'chennai': [80.2707, 13.0827],
  'kolkata': [88.3639, 22.5726],
  'hyderabad': [78.4867, 17.3850],
  'pune': [73.8567, 18.5204],
  'ahmedabad': [72.5714, 23.0225],
  'jaipur': [75.7873, 26.9124],
  // Tier 2 cities
  'lucknow': [80.9462, 26.8467],
  'kanpur': [80.3319, 26.4499],
  'nagpur': [79.0882, 21.1458],
  'indore': [75.8577, 22.7196],
  'bhopal': [77.4126, 23.2599],
  'visakhapatnam': [83.2185, 17.6868],
  'patna': [85.1376, 25.5941],
  'vadodara': [73.1812, 22.3072],
  'ghaziabad': [77.4538, 28.6692],
  'ludhiana': [75.8573, 30.9010],
  'agra': [78.0081, 27.1767],
  'nashik': [73.7898, 19.9975],
  'faridabad': [77.3178, 28.4089],
  'meerut': [77.7064, 28.9845],
  'rajkot': [70.8022, 22.3039],
  'varanasi': [82.9913, 25.3176],
  'srinagar': [74.7973, 34.0837],
  'amritsar': [74.8723, 31.6340],
  'ranchi': [85.3096, 23.3441],
  'coimbatore': [76.9558, 11.0168],
  'guwahati': [91.7362, 26.1445],
  'chandigarh': [76.7794, 30.7333],
  'mysore': [76.6394, 12.2958],
  'mysuru': [76.6394, 12.2958],
  'thiruvananthapuram': [76.9366, 8.5241],
  'trivandrum': [76.9366, 8.5241],
  'kochi': [76.2673, 9.9312],
  'cochin': [76.2673, 9.9312],
  'goa': [73.8278, 15.4909],
  'panaji': [73.8278, 15.4909],
  'udaipur': [73.7125, 24.5854],
  'jodhpur': [73.0243, 26.2389],
  'shimla': [77.1734, 31.1048],
  'manali': [77.1887, 32.2396],
  'dehradun': [78.0322, 30.3165],
  'rishikesh': [78.2676, 30.0869],
  'haridwar': [78.1642, 29.9457],
  'darjeeling': [88.2636, 27.0360],
  'gangtok': [88.6065, 27.3389],
  'gwalior': [78.1828, 26.2183],
  'aurangabad': [75.3433, 19.8762],
  'parbhani': [76.7748, 19.2704],
  'hingoli': [77.1500, 19.7167],
  'karad': [74.1833, 17.2833],
  'satara': [74.0183, 17.6805],
  'kolhapur': [74.2433, 16.7050],
  'sangli': [74.5815, 16.8524],
  'solapur': [75.9064, 17.6599],
  'ratnagiri': [73.3120, 16.9902],
  'sindhudurg': [73.6310, 16.3489],
  'latur': [76.5604, 18.3968],
  'osmanabad': [76.0400, 18.1860],
  'nanded': [77.3000, 19.1500],
  'jalgaon': [75.5626, 21.0077],
  'dhule': [74.7749, 20.9042],
  'ahmednagar': [74.7496, 19.0948],
  'beed': [75.7600, 18.9890],
  'thane': [72.9781, 19.2183],
  'navi mumbai': [73.0297, 19.0330],
  // Major stations/airports
  'mumbai central': [72.8347, 18.9712],
  'mumbai airport': [72.8679, 19.0896],
  'delhi junction': [77.2167, 28.6417],
  'delhi airport': [77.1025, 28.5562],
  'chennai central': [80.2707, 13.0878],
  'chennai airport': [80.1756, 12.9941],
  'kolkata station': [88.3426, 22.5574],
  'kolkata airport': [88.4467, 22.6547],
  'bangalore airport': [77.7062, 13.1979],
  'hyderabad airport': [78.4294, 17.2403],
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { locations } = await req.json();
    
    if (!locations || !Array.isArray(locations)) {
      return new Response(
        JSON.stringify({ error: 'Locations array is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const MAPBOX_TOKEN = Deno.env.get("MAPBOX_PUBLIC_TOKEN");
    
    const results: { location: string; coordinates: [number, number] | null }[] = [];

    for (const location of locations) {
      const normalizedLocation = location.toLowerCase().trim();
      
      // Check local cache first
      let coords: [number, number] | null = null;
      
      // Try exact match
      if (cityCoordinates[normalizedLocation]) {
        coords = cityCoordinates[normalizedLocation];
      } else {
        // Try partial match - strip common suffixes first
        const stripped = normalizedLocation
          .replace(/\b(city center|bus stand|bus station|railway station|main bus stand|taxi stand|junction|airport|central|station|non-ac bus stop|nearest|final destination in)\b/gi, '')
          .trim();
        
        if (stripped && cityCoordinates[stripped]) {
          coords = cityCoordinates[stripped];
        } else {
          // Try if any cached city name is contained in the location
          for (const [city, cityCoords] of Object.entries(cityCoordinates)) {
            if (normalizedLocation.includes(city) || city.includes(stripped || normalizedLocation)) {
              coords = cityCoords;
              break;
            }
          }
        }
      }

      // If not in cache and we have a Mapbox token, try geocoding
      if (!coords && MAPBOX_TOKEN) {
        try {
          const geocodeUrl = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(location + ', India')}.json?access_token=${MAPBOX_TOKEN}&limit=1`;
          const response = await fetch(geocodeUrl);
          const data = await response.json();
          
          if (data.features && data.features.length > 0) {
            const [lng, lat] = data.features[0].center;
            coords = [lng, lat];
          }
        } catch (geocodeError) {
          console.error('Geocoding error for', location, geocodeError);
        }
      }

      results.push({ location, coordinates: coords });
    }

    return new Response(JSON.stringify({ results }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error("Error in geocode function:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
