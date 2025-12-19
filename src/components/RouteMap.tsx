import { useEffect, useRef, useState, useCallback } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { supabase } from '@/integrations/supabase/client';
import { useRouteSearchContext } from '@/contexts/RouteSearchContext';
import { Radio } from 'lucide-react';

interface RouteSegment {
  mode: string;
  from: string;
  to: string;
  fromCoords: [number, number];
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

// Default route for demo - Mumbai to Delhi
const defaultSegments: RouteSegment[] = [
  {
    mode: 'auto',
    from: 'Home',
    to: 'Mumbai Central',
    fromCoords: [72.8777, 19.0760],
    toCoords: [72.8347, 18.9712],
  },
  {
    mode: 'train',
    from: 'Mumbai Central',
    to: 'Delhi Junction',
    fromCoords: [72.8347, 18.9712],
    toCoords: [77.2167, 28.6417],
  },
  {
    mode: 'taxi',
    from: 'Delhi Junction',
    to: 'Destination',
    fromCoords: [77.2167, 28.6417],
    toCoords: [77.2090, 28.6139],
  },
];

const RouteMap = ({ className = '' }: RouteMapProps) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const markersRef = useRef<mapboxgl.Marker[]>([]);
  const [mapboxToken, setMapboxToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [segments, setSegments] = useState<RouteSegment[]>(defaultSegments);
  const [geocoding, setGeocoding] = useState(false);
  const [isRealtime, setIsRealtime] = useState(false);
  
  const { routes, searchQuery } = useRouteSearchContext();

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

  // Geocode route segments when routes change
  useEffect(() => {
    const geocodeRouteSegments = async () => {
      console.log('Geocoding routes:', routes.length);
      
      if (!routes.length) {
        console.log('No routes, using defaults');
        setSegments(defaultSegments);
        return;
      }

      const route = routes[0]; // Use recommended/first route
      console.log('Using route:', route.origin, '->', route.destination);
      
      if (!route.segments?.length) {
        console.log('No segments in route');
        return;
      }

      setGeocoding(true);

      try {
        // Collect all unique locations
        const locations = new Set<string>();
        route.segments.forEach(seg => {
          locations.add(seg.from);
          locations.add(seg.to);
        });

        console.log('Geocoding locations:', Array.from(locations));

        // Geocode all locations
        const { data, error } = await supabase.functions.invoke('geocode', {
          body: { locations: Array.from(locations) },
        });

        if (error) {
          console.error('Geocoding error:', error);
          return;
        }

        console.log('Geocoding response:', data);

        const coordsMap: Record<string, [number, number]> = {};
        data.results?.forEach((result: { location: string; coordinates: [number, number] | null }) => {
          if (result.coordinates) {
            coordsMap[result.location] = result.coordinates;
            console.log(`Mapped: ${result.location} -> [${result.coordinates}]`);
          } else {
            console.warn(`No coords for: ${result.location}`);
          }
        });

        // Build segments with coordinates
        const newSegments: RouteSegment[] = route.segments
          .filter(seg => {
            const hasFrom = !!coordsMap[seg.from];
            const hasTo = !!coordsMap[seg.to];
            if (!hasFrom || !hasTo) {
              console.warn(`Missing coords: from=${seg.from}(${hasFrom}), to=${seg.to}(${hasTo})`);
            }
            return hasFrom && hasTo;
          })
          .map(seg => ({
            mode: seg.mode,
            from: seg.from,
            to: seg.to,
            fromCoords: coordsMap[seg.from],
            toCoords: coordsMap[seg.to],
          }));

        console.log('New segments:', newSegments.length);
        
        if (newSegments.length > 0) {
          setSegments(newSegments);
        } else {
          console.warn('No valid segments, keeping current');
        }
      } catch (err) {
        console.error('Error geocoding:', err);
      } finally {
        setGeocoding(false);
      }
    };

    geocodeRouteSegments();
  }, [routes]);

  // Clear and redraw map layers
  const updateMapLayers = useCallback(() => {
    if (!map.current) {
      console.log('Map not ready yet');
      return;
    }
    
    if (!map.current.isStyleLoaded()) {
      console.log('Style not loaded yet, waiting...');
      // Wait for style to load
      map.current.once('style.load', () => {
        updateMapLayers();
      });
      return;
    }

    console.log('Updating map layers with segments:', segments.length);

    // Remove existing markers
    markersRef.current.forEach(marker => marker.remove());
    markersRef.current = [];

    // Remove existing layers and sources
    for (let i = 0; i < 20; i++) {
      const layerId = `route-layer-${i}`;
      const sourceId = `route-${i}`;
      
      if (map.current!.getLayer(layerId)) {
        map.current!.removeLayer(layerId);
      }
      if (map.current!.getSource(sourceId)) {
        map.current!.removeSource(sourceId);
      }
    }

    // Add new route segments
    segments.forEach((segment, index) => {
      const sourceId = `route-${index}`;
      const layerId = `route-layer-${index}`;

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

      // Add start marker
      if (index === 0) {
        const startMarker = new mapboxgl.Marker({ color: '#22c55e' })
          .setLngLat(segment.fromCoords)
          .setPopup(new mapboxgl.Popup().setHTML(`<strong>Start:</strong> ${segment.from}`))
          .addTo(map.current!);
        markersRef.current.push(startMarker);
      }

      // Add end marker
      if (index === segments.length - 1) {
        const endMarker = new mapboxgl.Marker({ color: '#ef4444' })
          .setLngLat(segment.toCoords)
          .setPopup(new mapboxgl.Popup().setHTML(`<strong>End:</strong> ${segment.to}`))
          .addTo(map.current!);
        markersRef.current.push(endMarker);
      }

      // Add intermediate markers
      if (index > 0) {
        const intermediateMarker = new mapboxgl.Marker({ 
          color: modeColors[segment.mode] || '#6366f1', 
          scale: 0.7 
        })
          .setLngLat(segment.fromCoords)
          .setPopup(new mapboxgl.Popup().setHTML(`<strong>${segment.from}</strong><br/>Mode: ${segment.mode}`))
          .addTo(map.current!);
        markersRef.current.push(intermediateMarker);
      }
    });

    // Fit map to show all route segments
    if (segments.length > 0) {
      const allCoords = segments.flatMap(s => [s.fromCoords, s.toCoords]);
      const bounds = allCoords.reduce(
        (bounds, coord) => bounds.extend(coord as [number, number]),
        new mapboxgl.LngLatBounds(allCoords[0], allCoords[0])
      );

      console.log('Fitting bounds to:', bounds.toString());

      map.current!.fitBounds(bounds, {
        padding: 60,
        maxZoom: 10,
        duration: 1500,
      });
    }
  }, [segments]);

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current || !mapboxToken) return;

    if (map.current) {
      // Map already exists, just update layers
      if (map.current.isStyleLoaded()) {
        updateMapLayers();
      }
      return;
    }

    mapboxgl.accessToken = mapboxToken;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/light-v11',
      center: [78.9629, 22.5937],
      zoom: 4.5,
      pitch: 30,
    });

    map.current.addControl(
      new mapboxgl.NavigationControl({
        visualizePitch: true,
      }),
      'top-right'
    );

    map.current.on('load', () => {
      updateMapLayers();
    });

    return () => {
      map.current?.remove();
      map.current = null;
    };
  }, [mapboxToken, updateMapLayers]);

  // Update layers when segments change
  useEffect(() => {
    if (map.current && map.current.isStyleLoaded()) {
      updateMapLayers();
    }
  }, [segments, updateMapLayers]);

  // Subscribe to realtime updates for saved routes
  useEffect(() => {
    const channel = supabase
      .channel('saved-routes-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'saved_routes'
        },
        (payload) => {
          console.log('Realtime update:', payload);
          setIsRealtime(true);
          setTimeout(() => setIsRealtime(false), 2000);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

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
      
      {/* Realtime indicator */}
      {isRealtime && (
        <div className="absolute top-4 right-16 bg-primary text-primary-foreground px-3 py-1 rounded-full text-xs flex items-center gap-1 animate-pulse">
          <Radio className="w-3 h-3" />
          Live Update
        </div>
      )}
      
      {/* Route info overlay */}
      {searchQuery && (
        <div className="absolute top-4 left-4 bg-card/90 backdrop-blur-sm rounded-lg p-3 shadow-md">
          <p className="text-sm font-semibold text-foreground">
            {searchQuery.origin} → {searchQuery.destination}
          </p>
          {geocoding && (
            <p className="text-xs text-muted-foreground mt-1">Mapping route...</p>
          )}
        </div>
      )}
      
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
