import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Clock, IndianRupee, ArrowRight, Star, MapPin, Navigation, Loader2, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface SharedRouteData {
  origin: string;
  destination: string;
  travel_date: string | null;
  route_data: {
    segments: { mode: string; from: string; to: string; duration: string; price: number }[];
    totalDuration: string;
    totalPrice: number;
    rating: number;
  };
}

const transportIcons: Record<string, string> = {
  auto: "🛺",
  taxi: "🚕",
  train: "🚂",
  flight: "✈️",
  bus: "🚌",
  walk: "🚶",
};

const SharedRoute = () => {
  const { shareCode } = useParams<{ shareCode: string }>();
  const [route, setRoute] = useState<SharedRouteData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSharedRoute = async () => {
      if (!shareCode) {
        setError("Invalid share link");
        setLoading(false);
        return;
      }

      try {
        const { data, error: fetchError } = await supabase
          .from("shared_routes")
          .select("*")
          .eq("share_code", shareCode)
          .single();

        if (fetchError || !data) {
          setError("Route not found or has expired");
          return;
        }

        setRoute(data as unknown as SharedRouteData);
      } catch {
        setError("Failed to load route");
      } finally {
        setLoading(false);
      }
    };

    fetchSharedRoute();
  }, [shareCode]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading shared route...</p>
        </div>
      </div>
    );
  }

  if (error || !route) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-8">
          <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <MapPin className="w-8 h-8 text-destructive" />
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-2">Route Not Found</h1>
          <p className="text-muted-foreground mb-6">{error}</p>
          <Link to="/">
            <Button>
              <Home className="w-4 h-4 mr-2" />
              Go to Homepage
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const routeData = route.route_data;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border">
        <div className="container mx-auto px-4 py-4">
          <Link to="/" className="flex items-center gap-2 text-primary hover:opacity-80 transition-opacity">
            <MapPin className="w-6 h-6" />
            <span className="font-bold text-xl">RouteMate</span>
          </Link>
        </div>
      </header>

      {/* Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          {/* Route header */}
          <div className="text-center mb-8">
            <Badge className="mb-4">Shared Route</Badge>
            <h1 className="text-3xl font-bold text-foreground mb-2 flex items-center justify-center gap-3">
              <MapPin className="w-6 h-6 text-primary" />
              {route.origin}
              <ArrowRight className="w-6 h-6" />
              <Navigation className="w-6 h-6 text-primary" />
              {route.destination}
            </h1>
            {route.travel_date && (
              <p className="text-muted-foreground">
                Travel Date: {new Date(route.travel_date).toLocaleDateString('en-IN', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </p>
            )}
          </div>

          {/* Route card */}
          <div className="bg-card rounded-2xl p-6 border border-border shadow-lg">
            {/* Stats */}
            <div className="flex items-center justify-center gap-8 mb-6 pb-6 border-b border-border">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-muted-foreground" />
                <span className="font-semibold text-lg">{routeData.totalDuration}</span>
              </div>
              <div className="flex items-center gap-1">
                <IndianRupee className="w-5 h-5 text-muted-foreground" />
                <span className="font-bold text-xl">{routeData.totalPrice.toLocaleString()}</span>
              </div>
              <div className="flex items-center gap-1">
                <Star className="w-5 h-5 fill-transport-taxi text-transport-taxi" />
                <span className="font-medium">{routeData.rating}</span>
              </div>
            </div>

            {/* Segments */}
            <div className="space-y-4">
              {routeData.segments.map((segment, index) => (
                <div key={index} className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-xl">
                    {transportIcons[segment.mode] || "🚗"}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span>{segment.from}</span>
                      <ArrowRight className="w-4 h-4" />
                      <span>{segment.to}</span>
                    </div>
                    <div className="flex items-center gap-3 mt-1">
                      <Badge variant="secondary" className="capitalize">{segment.mode}</Badge>
                      <span className="text-sm">{segment.duration}</span>
                      <span className="text-sm font-medium">₹{segment.price.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* CTA */}
            <div className="mt-8 pt-6 border-t border-border">
              <Link to="/">
                <Button className="w-full" size="lg">
                  <MapPin className="w-5 h-5 mr-2" />
                  Plan Your Own Route
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default SharedRoute;
