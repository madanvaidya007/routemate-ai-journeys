import { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { supabase } from '@/integrations/supabase/client';

interface RouteSegment {
  mode: string;
  from: string;
  to: string;
  fromCoords: [number, number];
  toCoords: [number, number];
}

interface RouteMapProps {
  segments?: RouteSegment[];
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

// Sample route for demo - Mumbai to Delhi
const defaultSegments: RouteSegment[] = [
  {
    mode: 'auto',
    from: 'Home',
    to: 'Mumbai Central',
    fromCoords: [72.8777, 19.0760], // Mumbai
    toCoords: [72.8347, 18.9712], // Mumbai Central Station
  },
  {
    mode: 'train',
    from: 'Mumbai Central',
    to: 'Delhi Junction',
    fromCoords: [72.8347, 18.9712],
    toCoords: [77.2167, 28.6417], // Delhi Junction
  },
  {
    mode: 'taxi',
    from: 'Delhi Junction',
    to: 'Destination',
    fromCoords: [77.2167, 28.6417],
    toCoords: [77.2090, 28.6139], // Connaught Place
  },
];

const RouteMap = ({ segments = defaultSegments, className = '' }: RouteMapProps) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const [mapboxToken, setMapboxToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch Mapbox token
  useEffect(() => {
    const fetchToken = async () => {
      try {
        const { data, error } = await supabase.functions.invoke('get-mapbox-token');
        
        if (error) {
          console.error('Error fetching Mapbox token:', error);
          setError('Failed to load map configuration');
          setLoading(false);
          return;
        }
        
        if (data?.token) {
          setMapboxToken(data.token);
        } else {
          setError('Map token not available');
        }
      } catch (err) {
        console.error('Error:', err);
        setError('Failed to initialize map');
      } finally {
        setLoading(false);
      }
    };

    fetchToken();
  }, []);

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current || !mapboxToken || map.current) return;

    mapboxgl.accessToken = mapboxToken;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/light-v11',
      center: [78.9629, 22.5937], // Center of India
      zoom: 4.5,
      pitch: 30,
    });

    // Add navigation controls
    map.current.addControl(
      new mapboxgl.NavigationControl({
        visualizePitch: true,
      }),
      'top-right'
    );

    map.current.on('load', () => {
      if (!map.current) return;

      // Add route segments
      segments.forEach((segment, index) => {
        const sourceId = `route-${index}`;
        const layerId = `route-layer-${index}`;

        // Add source
        map.current!.addSource(sourceId, {
          type: 'geojson',
          data: {
            type: 'Feature',
            properties: {},
            geometry: {
              type: 'LineString',
              coordinates: [segment.fromCoords, segment.toCoords],
            },
          },
        });

        // Add layer with mode-specific color
        map.current!.addLayer({
          id: layerId,
          type: 'line',
          source: sourceId,
          layout: {
            'line-join': 'round',
            'line-cap': 'round',
          },
          paint: {
            'line-color': modeColors[segment.mode] || '#6366f1',
            'line-width': segment.mode === 'flight' ? 3 : 5,
            'line-dasharray': segment.mode === 'flight' ? [2, 2] : [1],
          },
        });

        // Add markers at start and end
        if (index === 0) {
          new mapboxgl.Marker({ color: '#22c55e' })
            .setLngLat(segment.fromCoords)
            .setPopup(new mapboxgl.Popup().setHTML(`<strong>Start:</strong> ${segment.from}`))
            .addTo(map.current!);
        }

        if (index === segments.length - 1) {
          new mapboxgl.Marker({ color: '#ef4444' })
            .setLngLat(segment.toCoords)
            .setPopup(new mapboxgl.Popup().setHTML(`<strong>End:</strong> ${segment.to}`))
            .addTo(map.current!);
        }

        // Add intermediate markers
        if (index > 0) {
          new mapboxgl.Marker({ color: modeColors[segment.mode] || '#6366f1', scale: 0.7 })
            .setLngLat(segment.fromCoords)
            .setPopup(new mapboxgl.Popup().setHTML(`<strong>${segment.from}</strong><br/>Mode: ${segment.mode}`))
            .addTo(map.current!);
        }
      });

      // Fit map to show all route segments
      const allCoords = segments.flatMap(s => [s.fromCoords, s.toCoords]);
      const bounds = allCoords.reduce(
        (bounds, coord) => bounds.extend(coord as [number, number]),
        new mapboxgl.LngLatBounds(allCoords[0], allCoords[0])
      );

      map.current!.fitBounds(bounds, {
        padding: 50,
        maxZoom: 12,
      });
    });

    return () => {
      map.current?.remove();
      map.current = null;
    };
  }, [mapboxToken, segments]);

  if (loading) {
    return (
      <div className={`flex items-center justify-center bg-muted rounded-xl ${className}`}>
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">Loading map...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`flex items-center justify-center bg-muted rounded-xl ${className}`}>
        <div className="text-center text-muted-foreground">
          <p>{error}</p>
          <p className="text-sm mt-2">Please check your Mapbox configuration</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative rounded-xl overflow-hidden shadow-lg ${className}`}>
      <div ref={mapContainer} className="w-full h-full" />
      
      {/* Legend */}
      <div className="absolute bottom-4 left-4 bg-card/90 backdrop-blur-sm rounded-lg p-3 shadow-md">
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
