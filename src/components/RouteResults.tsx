import { Clock, IndianRupee, ArrowRight, ExternalLink, Star, Bike, Car, Train, Plane, Bus, PersonStanding, Heart, Sparkles, GitCompare, Share2 } from "lucide-react";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useRouteSearchContext, Route } from "@/contexts/RouteSearchContext";
import { getBookingLink, getRouteBookingLinks } from "@/lib/bookingLinks";
import RouteComparison from "./RouteComparison";
import RouteShareDialog from "./RouteShareDialog";
import { format } from "date-fns";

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

const platformColors: Record<string, string> = {
  ConfirmTkt: "bg-transport-train hover:bg-transport-train/90",
  MakeMyTrip: "bg-transport-flight hover:bg-transport-flight/90",
  RedBus: "bg-transport-bus hover:bg-transport-bus/90",
  Uber: "bg-transport-taxi hover:bg-transport-taxi/90",
  Ola: "bg-transport-taxi hover:bg-transport-taxi/90",
};

const RouteResults = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [savingId, setSavingId] = useState<number | null>(null);
  const { routes, isLoading, searchQuery, travelDate, comparedRoutes, toggleCompareRoute, clearComparison } = useRouteSearchContext();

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

  const handleBookSegment = (mode: string, from: string, to: string) => {
    const dateStr = travelDate ? format(travelDate, "yyyy-MM-dd") : undefined;
    const { url, platform } = getBookingLink(mode, from, to, dateStr);
    
    if (url !== '#') {
      window.open(url, '_blank', 'noopener,noreferrer');
      toast({
        title: `Opening ${platform}`,
        description: `Redirecting to book your ${mode}...`,
      });
    } else {
      toast({
        title: "Booking unavailable",
        description: `We couldn't generate a booking link for this ${mode} segment. Please try searching with more specific locations.`,
        variant: "destructive",
      });
    }
  };

  return (
    <>
      <section id="route-results" className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          {/* Section Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full mb-4">
              <Sparkles className="w-4 h-4" />
              <span className="text-sm font-medium">AI-Powered Route Planning</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              {searchQuery ? `${searchQuery.origin} → ${searchQuery.destination}` : "Find Your Perfect Route"}
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              {searchQuery 
                ? `AI-optimized multimodal travel options${travelDate ? ` for ${format(travelDate, "MMMM d, yyyy")}` : ""}`
                : "Use the search above to get AI-optimized travel options"}
            </p>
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
              <p>Enter your travel details in the hero section above to discover AI-optimized routes</p>
            </div>
          )}

          {/* Compare hint */}
          {routes.length > 1 && comparedRoutes.length === 0 && (
            <div className="text-center mb-6">
              <p className="text-sm text-muted-foreground">
                <GitCompare className="w-4 h-4 inline mr-1" />
                Click "Compare" on routes to see side-by-side analysis
              </p>
            </div>
          )}

          {/* Routes */}
          <div className="max-w-4xl mx-auto space-y-6">
            {routes.map((route) => {
              const bookingLinks = getRouteBookingLinks(route.segments);
              const isCompared = comparedRoutes.includes(route.id);
              
              return (
                <div
                  key={route.id}
                  className={`bg-card rounded-2xl p-6 border shadow-md transition-all duration-300 hover:shadow-lg ${
                    route.recommended ? "border-primary ring-2 ring-primary/20" : 
                    isCompared ? "border-accent ring-2 ring-accent/40" : "border-border"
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
                      {isCompared && (
                        <Badge variant="secondary">
                          <GitCompare className="w-3 h-3 mr-1" />
                          Comparing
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
                        const Icon = transportIcons[segment.mode] || PersonStanding;
                        const isBookable = ['train', 'flight', 'bus', 'taxi'].includes(segment.mode.toLowerCase());
                        
                        return (
                          <div key={index} className="flex items-center gap-2">
                            {/* Segment Card */}
                            <div 
                              className={`flex-shrink-0 bg-background rounded-xl p-4 border border-border min-w-[140px] ${
                                isBookable ? 'cursor-pointer hover:border-primary transition-colors' : ''
                              }`}
                              onClick={() => isBookable && handleBookSegment(segment.mode, segment.from, segment.to)}
                            >
                              <div className="flex items-center gap-2 mb-2">
                                <div className={`w-8 h-8 rounded-lg ${transportColors[segment.mode] || 'bg-muted'} flex items-center justify-center`}>
                                  <Icon className="w-4 h-4" />
                                </div>
                                <span className="text-sm font-medium text-foreground capitalize">{segment.mode}</span>
                              </div>
                              <div className="text-xs text-muted-foreground space-y-1">
                                <div className="truncate">{segment.from}</div>
                                <div className="text-primary font-medium">↓ {segment.duration}</div>
                                <div className="truncate">{segment.to}</div>
                              </div>
                              <div className="mt-2 flex items-center justify-between">
                                <span className="text-sm font-semibold text-foreground">₹{segment.price}</span>
                                {isBookable && (
                                  <ExternalLink className="w-3 h-3 text-muted-foreground" />
                                )}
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

                  {/* Booking Links */}
                  {bookingLinks.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-border">
                      <p className="text-sm text-muted-foreground mb-3">Book individual segments:</p>
                      <div className="flex flex-wrap gap-2">
                        {bookingLinks.map((link, index) => (
                          <Button
                            key={index}
                            size="sm"
                            className={`${platformColors[link.platform] || 'bg-primary'} text-primary-foreground`}
                            onClick={() => window.open(link.url, '_blank', 'noopener,noreferrer')}
                          >
                            <span className="capitalize">{link.mode}</span>
                            <span className="text-xs opacity-80 ml-1">via {link.platform}</span>
                            <ExternalLink className="w-3 h-3 ml-1" />
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex flex-wrap gap-3 mt-4 pt-4 border-t border-border">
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
                    <Button
                      variant={isCompared ? "secondary" : "outline"}
                      className="flex-1 md:flex-none"
                      onClick={() => toggleCompareRoute(route.id)}
                    >
                      <GitCompare className="w-4 h-4" />
                      {isCompared ? "Remove from Compare" : "Compare"}
                    </Button>
                    <RouteShareDialog route={route} travelDate={travelDate} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Comparison Panel */}
      <RouteComparison
        routes={routes}
        selectedRoutes={comparedRoutes}
        onToggleRoute={toggleCompareRoute}
        onClearComparison={clearComparison}
      />
    </>
  );
};

export default RouteResults;
