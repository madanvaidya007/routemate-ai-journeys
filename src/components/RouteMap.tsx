import { useEffect, useRef, useState, useCallback } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { supabase } from '@/integrations/supabase/client';
import { useRouteSearchContext } from '@/contexts/RouteSearchContext';
import { Radio } from 'lucide-react';

interface RouteSegment {
  mode: string;
  from: string;
  to: string;
  fromCoords: [number, number]; // [lng, lat]
  toCoords: [number, number];
}

interface RouteMapProps {
  className?: string;
}

const modeColors: Record<string, string> = {
  auto: '#f59e0b',
  taxi: '#eab308',
  bus: '#22c55e',
  train: '#3b82f6',
  flight: '#a855f7',
  walk: '#f97316',
};

const RouteMap = ({ className = '' }: RouteMapProps) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const layerGroup = useRef<L.LayerGroup | null>(null);
  const [segments, setSegments] = useState<RouteSegment[]>([]);
  const [geocoding, setGeocoding] = useState(false);
  const [isRealtime, setIsRealtime] = useState(false);

  const { routes, searchQuery } = useRouteSearchContext();

  // Geocode route segments when routes change
  useEffect(() => {
    const geocodeRouteSegments = async () => {
      if (!routes.length) {
        setSegments([]);
        return;
      }

      const route = routes[0];
      if (!route.segments?.length) return;

      setGeocoding(true);

      try {
        const locations = new Set<string>();
        route.segments.forEach(seg => {
          locations.add(seg.from);
          locations.add(seg.to);
        });

        const { data, error } = await supabase.functions.invoke('geocode', {
          body: { locations: Array.from(locations) },
        });

        if (error) {
          console.error('Geocoding error:', error);
          return;
        }

        const coordsMap: Record<string, [number, number]> = {};
        data.results?.forEach((result: { location: string; coordinates: [number, number] | null }) => {
          if (result.coordinates) {
            coordsMap[result.location] = result.coordinates;
          }
        });

        const newSegments: RouteSegment[] = route.segments
          .filter(seg => !!coordsMap[seg.from] && !!coordsMap[seg.to])
          .map(seg => ({
            mode: seg.mode,
            from: seg.from,
            to: seg.to,
            fromCoords: coordsMap[seg.from],
            toCoords: coordsMap[seg.to],
          }));

        if (newSegments.length > 0) {
          setSegments(newSegments);
        }
      } catch (err) {
        console.error('Error geocoding:', err);
      } finally {
        setGeocoding(false);
      }
    };

    geocodeRouteSegments();
  }, [routes]);

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    map.current = L.map(mapContainer.current, {
      center: [22.5937, 78.9629], // Center of India [lat, lng]
      zoom: 5,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 18,
    }).addTo(map.current);

    layerGroup.current = L.layerGroup().addTo(map.current);

    return () => {
      map.current?.remove();
      map.current = null;
    };
  }, []);

  // Update map layers when segments change
  useEffect(() => {
    if (!map.current || !layerGroup.current) return;

    layerGroup.current.clearLayers();

    if (segments.length === 0) return;

    const allLatLngs: L.LatLngExpression[] = [];

    segments.forEach((segment, index) => {
      // Leaflet uses [lat, lng] format
      const from: L.LatLngExpression = [segment.fromCoords[1], segment.fromCoords[0]];
      const to: L.LatLngExpression = [segment.toCoords[1], segment.toCoords[0]];

      allLatLngs.push(from, to);

      // Draw line
      const polyline = L.polyline([from, to], {
        color: modeColors[segment.mode] || '#6366f1',
        weight: segment.mode === 'flight' ? 3 : 5,
        dashArray: segment.mode === 'flight' ? '10, 10' : undefined,
        opacity: 0.8,
      });
      layerGroup.current!.addLayer(polyline);

      // Start marker
      if (index === 0) {
        const startMarker = L.circleMarker(from, {
          radius: 10,
          fillColor: '#22c55e',
          color: '#fff',
          weight: 2,
          fillOpacity: 1,
        }).bindPopup(`<strong>Start:</strong> ${segment.from}`);
        layerGroup.current!.addLayer(startMarker);
      }

      // End marker
      if (index === segments.length - 1) {
        const endMarker = L.circleMarker(to, {
          radius: 10,
          fillColor: '#ef4444',
          color: '#fff',
          weight: 2,
          fillOpacity: 1,
        }).bindPopup(`<strong>End:</strong> ${segment.to}`);
        layerGroup.current!.addLayer(endMarker);
      }

      // Intermediate markers
      if (index > 0) {
        const intermediateMarker = L.circleMarker(from, {
          radius: 7,
          fillColor: modeColors[segment.mode] || '#6366f1',
          color: '#fff',
          weight: 2,
          fillOpacity: 1,
        }).bindPopup(`<strong>${segment.from}</strong><br/>Mode: ${segment.mode}`);
        layerGroup.current!.addLayer(intermediateMarker);
      }
    });

    // Fit bounds
    if (allLatLngs.length > 0) {
      const bounds = L.latLngBounds(allLatLngs);
      map.current.fitBounds(bounds, { padding: [50, 50], maxZoom: 12 });
    }
  }, [segments]);

  // Subscribe to realtime updates
  useEffect(() => {
    const channel = supabase
      .channel('saved-routes-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'saved_routes' },
        () => {
          setIsRealtime(true);
          setTimeout(() => setIsRealtime(false), 2000);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <div className={`relative rounded-xl overflow-hidden shadow-lg ${className}`}>
      <div ref={mapContainer} className="w-full h-full" />

      {/* Realtime indicator */}
      {isRealtime && (
        <div className="absolute top-4 right-4 bg-primary text-primary-foreground px-3 py-1 rounded-full text-xs flex items-center gap-1 animate-pulse z-[1000]">
          <Radio className="w-3 h-3" />
          Live Update
        </div>
      )}

      {/* Route info overlay */}
      {searchQuery && (
        <div className="absolute top-4 left-4 bg-card/90 backdrop-blur-sm rounded-lg p-3 shadow-md z-[1000]">
          <p className="text-sm font-semibold text-foreground">
            {searchQuery.origin} → {searchQuery.destination}
          </p>
          {geocoding && (
            <p className="text-xs text-muted-foreground mt-1">Mapping route...</p>
          )}
        </div>
      )}

      {/* Legend */}
      <div className="absolute bottom-4 left-4 bg-card/90 backdrop-blur-sm rounded-lg p-3 shadow-md z-[1000]">
        <p className="text-xs font-semibold text-foreground mb-2">Transport Modes</p>
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(modeColors).map(([mode, color]) => (
            <div key={mode} className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: color }}
              />
              <span className="text-xs text-muted-foreground capitalize">{mode}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RouteMap;
