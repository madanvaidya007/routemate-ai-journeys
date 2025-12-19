import { useState } from "react";
import { X, Clock, IndianRupee, Check, AlertCircle, Star, Plus } from "lucide-react";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Route } from "@/contexts/RouteSearchContext";

interface RouteComparisonProps {
  routes: Route[];
  selectedRoutes: number[];
  onToggleRoute: (routeId: number) => void;
  onClearComparison: () => void;
}

const RouteComparison = ({ routes, selectedRoutes, onToggleRoute, onClearComparison }: RouteComparisonProps) => {
  const comparedRoutes = routes.filter(r => selectedRoutes.includes(r.id));

  if (selectedRoutes.length === 0) return null;

  const getProsCons = (route: Route, allRoutes: Route[]) => {
    const pros: string[] = [];
    const cons: string[] = [];

    const prices = allRoutes.map(r => r.totalPrice);
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);

    const durations = allRoutes.map(r => {
      const match = r.totalDuration.match(/(\d+)/g);
      return match ? parseInt(match[0]) * 60 + (parseInt(match[1]) || 0) : 0;
    });
    const minDuration = Math.min(...durations);
    const maxDuration = Math.max(...durations);

    const routeDuration = (() => {
      const match = route.totalDuration.match(/(\d+)/g);
      return match ? parseInt(match[0]) * 60 + (parseInt(match[1]) || 0) : 0;
    })();

    // Price analysis
    if (route.totalPrice === minPrice && allRoutes.length > 1) {
      pros.push("Cheapest option");
    } else if (route.totalPrice === maxPrice && allRoutes.length > 1) {
      cons.push("Most expensive");
    }

    // Duration analysis
    if (routeDuration === minDuration && allRoutes.length > 1) {
      pros.push("Fastest route");
    } else if (routeDuration === maxDuration && allRoutes.length > 1) {
      cons.push("Longest journey");
    }

    // Segment analysis
    if (route.segments.length <= 2) {
      pros.push("Fewer transfers");
    } else if (route.segments.length >= 4) {
      cons.push("Multiple transfers");
    }

    // Mode-specific pros
    if (route.segments.some(s => s.mode === "flight")) {
      pros.push("Includes flight (fast)");
    }
    if (route.segments.some(s => s.mode === "train")) {
      pros.push("Train travel (scenic)");
    }

    // Rating
    if (route.rating >= 4.5) {
      pros.push("Highly rated");
    }

    if (route.recommended) {
      pros.push("AI recommended");
    }

    return { pros, cons };
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border shadow-2xl animate-slide-up">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-foreground">
            Comparing {selectedRoutes.length} Routes
          </h3>
          <Button variant="ghost" size="sm" onClick={onClearComparison}>
            <X className="w-4 h-4 mr-1" />
            Clear
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[50vh] overflow-y-auto">
          {comparedRoutes.map((route) => {
            const { pros, cons } = getProsCons(route, comparedRoutes);

            return (
              <div
                key={route.id}
                className={`bg-background rounded-xl p-4 border ${
                  route.recommended ? "border-primary" : "border-border"
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    {route.recommended && (
                      <Badge className="bg-primary text-primary-foreground text-xs">
                        <Star className="w-3 h-3 mr-1" />
                        Best
                      </Badge>
                    )}
                    <span className="text-sm text-muted-foreground">
                      {route.segments.length} segments
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0"
                    onClick={() => onToggleRoute(route.id)}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>

                {/* Key metrics */}
                <div className="flex items-center gap-4 mb-4">
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    <span className="font-semibold text-foreground">{route.totalDuration}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <IndianRupee className="w-4 h-4 text-muted-foreground" />
                    <span className="font-bold text-foreground">₹{route.totalPrice.toLocaleString()}</span>
                  </div>
                </div>

                {/* Modes */}
                <div className="flex flex-wrap gap-1 mb-4">
                  {route.segments.map((seg, i) => (
                    <Badge key={i} variant="secondary" className="text-xs capitalize">
                      {seg.mode}
                    </Badge>
                  ))}
                </div>

                {/* Pros */}
                {pros.length > 0 && (
                  <div className="space-y-1 mb-2">
                    {pros.map((pro, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400">
                        <Check className="w-3 h-3 flex-shrink-0" />
                        <span>{pro}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Cons */}
                {cons.length > 0 && (
                  <div className="space-y-1">
                    {cons.map((con, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm text-amber-600 dark:text-amber-400">
                        <AlertCircle className="w-3 h-3 flex-shrink-0" />
                        <span>{con}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          {/* Add more slot */}
          {selectedRoutes.length < 3 && routes.length > selectedRoutes.length && (
            <div className="bg-background/50 rounded-xl p-4 border border-dashed border-border flex items-center justify-center min-h-[200px]">
              <div className="text-center text-muted-foreground">
                <Plus className="w-8 h-8 mx-auto mb-2" />
                <p className="text-sm">Click "Compare" on another route</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RouteComparison;
