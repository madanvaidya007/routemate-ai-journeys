import { Clock, IndianRupee, ArrowRight, ExternalLink, Star, Bike, Car, Train, Plane, Bus, PersonStanding, Heart, Sparkles } from "lucide-react";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import RouteSearchForm from "./RouteSearchForm";
import { useRouteSearch, Route } from "@/hooks/useRouteSearch";

const transportIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  auto: Bike,
  taxi: Car,
  train: Train,
  flight: Plane,
  bus: Bus,
  walk: PersonStanding,
};

const transportColors: Record<string, string> = {
  auto: "bg-transport-auto text-transport-auto-foreground",
  taxi: "bg-transport-taxi text-transport-taxi-foreground",
  train: "bg-transport-train text-transport-train-foreground",
  flight: "bg-transport-flight text-transport-flight-foreground",
  bus: "bg-transport-bus text-transport-bus-foreground",
  walk: "bg-transport-walk text-transport-walk-foreground",
};

const RouteResults = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [savingId, setSavingId] = useState<number | null>(null);
  const { routes, isLoading, searchRoutes } = useRouteSearch();

  const handleSaveRoute = async (route: Route) => {
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to save routes",
      });
      navigate("/auth");
      return;
    }

    setSavingId(route.id);
    
    try {
      const routeData = JSON.parse(JSON.stringify({
        totalDuration: route.totalDuration,
        totalPrice: route.totalPrice,
        segments: route.segments,
      }));
      
      const { error } = await supabase.from("saved_routes").insert([{
        user_id: user.id,
        origin: route.origin,
        destination: route.destination,
        route_data: routeData,
        is_favorite: false,
      }]);

      if (error) throw error;

      toast({
        title: "Route saved!",
        description: "View it in your dashboard",
      });
    } catch (error) {
      console.error("Error saving route:", error);
      toast({
        title: "Error",
        description: "Failed to save route. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSavingId(null);
    }
  };

  return (
    <section id="route-results" className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full mb-4">
            <Sparkles className="w-4 h-4" />
            <span className="text-sm font-medium">AI-Powered Route Planning</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Find Your Perfect Route
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Enter your origin and destination to get AI-optimized multimodal travel options
          </p>
        </div>

        {/* Search Form */}
        <div className="mb-12">
          <RouteSearchForm onSearch={searchRoutes} isLoading={isLoading} />
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="text-center py-12">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-muted-foreground">AI is analyzing the best routes for you...</p>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && routes.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <p>Enter your travel details above to discover AI-optimized routes</p>
          </div>
        )}

        {/* Routes */}
        <div className="max-w-4xl mx-auto space-y-6">
          {routes.map((route) => (
            <div
              key={route.id}
              className={`bg-card rounded-2xl p-6 border shadow-md transition-all duration-300 hover:shadow-lg ${
                route.recommended ? "border-primary ring-2 ring-primary/20" : "border-border"
              }`}
            >
              {/* Header */}
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div className="flex items-center gap-3">
                  {route.recommended && (
                    <Badge className="bg-primary text-primary-foreground">
                      <Star className="w-3 h-3 mr-1" />
                      Recommended
                    </Badge>
                  )}
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Star className="w-4 h-4 fill-transport-taxi text-transport-taxi" />
                    <span className="text-sm font-medium">{route.rating}</span>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-2 text-foreground">
                    <Clock className="w-5 h-5 text-muted-foreground" />
                    <span className="font-semibold">{route.totalDuration}</span>
                  </div>
                  <div className="flex items-center gap-1 text-foreground">
                    <IndianRupee className="w-5 h-5 text-muted-foreground" />
                    <span className="font-bold text-lg">{route.totalPrice.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Journey Timeline */}
              <div className="relative">
                <div className="flex items-center gap-2 overflow-x-auto pb-4">
                  {route.segments.map((segment, index) => {
                    const Icon = transportIcons[segment.mode];
                    return (
                      <div key={index} className="flex items-center gap-2">
                        {/* Segment Card */}
                        <div className="flex-shrink-0 bg-background rounded-xl p-4 border border-border min-w-[140px]">
                          <div className="flex items-center gap-2 mb-2">
                            <div className={`w-8 h-8 rounded-lg ${transportColors[segment.mode]} flex items-center justify-center`}>
                              <Icon className="w-4 h-4" />
                            </div>
                            <span className="text-sm font-medium text-foreground capitalize">{segment.mode}</span>
                          </div>
                          <div className="text-xs text-muted-foreground space-y-1">
                            <div className="truncate">{segment.from}</div>
                            <div className="text-primary font-medium">↓ {segment.duration}</div>
                            <div className="truncate">{segment.to}</div>
                          </div>
                          <div className="mt-2 text-sm font-semibold text-foreground">
                            ₹{segment.price}
                          </div>
                        </div>

                        {/* Connector */}
                        {index < route.segments.length - 1 && (
                          <ArrowRight className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-wrap gap-3 mt-4 pt-4 border-t border-border">
                <Button variant="hero" className="flex-1 md:flex-none">
                  Book This Route
                  <ExternalLink className="w-4 h-4" />
                </Button>
                <Button 
                  variant="heroOutline" 
                  className="flex-1 md:flex-none"
                  onClick={() => handleSaveRoute(route)}
                  disabled={savingId === route.id}
                >
                  {savingId === route.id ? (
                    <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Heart className="w-4 h-4" />
                  )}
                  {user ? "Save Route" : "Sign in to Save"}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default RouteResults;
