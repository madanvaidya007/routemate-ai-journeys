import { createContext, useContext, useState, ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface RouteSegment {
  mode: string;
  from: string;
  to: string;
  duration: string;
  price: number;
}

export interface Route {
  id: number;
  origin: string;
  destination: string;
  recommended?: boolean;
  totalDuration: string;
  totalPrice: number;
  segments: RouteSegment[];
  rating: number;
}

interface RouteSearchContextType {
  routes: Route[];
  isLoading: boolean;
  error: string | null;
  searchQuery: { origin: string; destination: string } | null;
  travelDate: Date | undefined;
  setTravelDate: (date: Date | undefined) => void;
  comparedRoutes: number[];
  toggleCompareRoute: (routeId: number) => void;
  clearComparison: () => void;
  searchRoutes: (origin: string, destination: string, preferences?: string) => Promise<void>;
  clearRoutes: () => void;
}

const RouteSearchContext = createContext<RouteSearchContextType | undefined>(undefined);

export const RouteSearchProvider = ({ children }: { children: ReactNode }) => {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<{ origin: string; destination: string } | null>(null);
  const [travelDate, setTravelDate] = useState<Date | undefined>(undefined);
  const [comparedRoutes, setComparedRoutes] = useState<number[]>([]);
  const { toast } = useToast();

  const toggleCompareRoute = (routeId: number) => {
    setComparedRoutes(prev => {
      if (prev.includes(routeId)) {
        return prev.filter(id => id !== routeId);
      }
      if (prev.length >= 3) {
        toast({
          title: "Comparison limit",
          description: "You can compare up to 3 routes at a time",
        });
        return prev;
      }
      return [...prev, routeId];
    });
  };

  const clearComparison = () => {
    setComparedRoutes([]);
  };

  const searchRoutes = async (origin: string, destination: string, preferences?: string) => {
    if (!origin.trim() || !destination.trim()) {
      toast({
        title: "Invalid input",
        description: "Please enter both origin and destination",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    setError(null);
    setSearchQuery({ origin, destination });
    setComparedRoutes([]);

    try {
      const { data, error: fnError } = await supabase.functions.invoke("plan-route", {
        body: { 
          origin, 
          destination, 
          preferences,
          travelDate: travelDate?.toISOString().split('T')[0]
        },
      });

      if (fnError) {
        throw new Error(fnError.message);
      }

      if (data.error) {
        throw new Error(data.error);
      }

      if (data.routes && Array.isArray(data.routes)) {
        setRoutes(data.routes);
        toast({
          title: "Routes found!",
          description: `Found ${data.routes.length} route options for your journey`,
        });
        
        setTimeout(() => {
          document.getElementById("route-results")?.scrollIntoView({ behavior: "smooth" });
        }, 100);
      } else {
        throw new Error("Invalid response format");
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to search routes";
      setError(message);
      toast({
        title: "Search failed",
        description: message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const clearRoutes = () => {
    setRoutes([]);
    setError(null);
    setSearchQuery(null);
    setComparedRoutes([]);
  };

  return (
    <RouteSearchContext.Provider value={{ 
      routes, 
      isLoading, 
      error, 
      searchQuery, 
      travelDate,
      setTravelDate,
      comparedRoutes,
      toggleCompareRoute,
      clearComparison,
      searchRoutes, 
      clearRoutes 
    }}>
      {children}
    </RouteSearchContext.Provider>
  );
};

export const useRouteSearchContext = () => {
  const context = useContext(RouteSearchContext);
  if (!context) {
    throw new Error("useRouteSearchContext must be used within a RouteSearchProvider");
  }
  return context;
};
