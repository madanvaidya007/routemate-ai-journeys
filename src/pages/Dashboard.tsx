import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Heart, Trash2, Clock, MapPin, Navigation, Star, ArrowRight } from "lucide-react";
import Header from "@/components/Header";

interface SavedRoute {
  id: string;
  origin: string;
  destination: string;
  route_data: {
    totalDuration: string;
    totalPrice: number;
    segments: Array<{
      mode: string;
      from: string;
      to: string;
      duration: string;
      price: number;
    }>;
  };
  is_favorite: boolean;
  created_at: string;
}

interface TripHistoryItem {
  id: string;
  origin: string;
  destination: string;
  route_data: {
    totalDuration: string;
    totalPrice: number;
  };
  traveled_at: string;
  rating: number | null;
  notes: string | null;
}

const Dashboard = () => {
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  const [savedRoutes, setSavedRoutes] = useState<SavedRoute[]>([]);
  const [tripHistory, setTripHistory] = useState<TripHistoryItem[]>([]);
  const [activeTab, setActiveTab] = useState<"saved" | "history">("saved");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    try {
      // Fetch saved routes
      const { data: routes, error: routesError } = await supabase
        .from("saved_routes")
        .select("*")
        .order("created_at", { ascending: false });

      if (routesError) throw routesError;
      setSavedRoutes((routes || []).map(r => ({
        ...r,
        route_data: r.route_data as SavedRoute['route_data']
      })));

      // Fetch trip history
      const { data: history, error: historyError } = await supabase
        .from("trip_history")
        .select("*")
        .order("traveled_at", { ascending: false });

      if (historyError) throw historyError;
      setTripHistory((history || []).map(h => ({
        ...h,
        route_data: h.route_data as TripHistoryItem['route_data']
      })));
    } catch (error) {
      console.error("Error fetching data:", error);
      toast({
        title: "Error",
        description: "Failed to load your data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = async (routeId: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from("saved_routes")
        .update({ is_favorite: !currentStatus })
        .eq("id", routeId);

      if (error) throw error;

      setSavedRoutes((prev) =>
        prev.map((route) =>
          route.id === routeId ? { ...route, is_favorite: !currentStatus } : route
        )
      );

      toast({
        title: !currentStatus ? "Added to favorites" : "Removed from favorites",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update favorite status",
        variant: "destructive",
      });
    }
  };

  const deleteRoute = async (routeId: string) => {
    try {
      const { error } = await supabase
        .from("saved_routes")
        .delete()
        .eq("id", routeId);

      if (error) throw error;

      setSavedRoutes((prev) => prev.filter((route) => route.id !== routeId));

      toast({
        title: "Route deleted",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete route",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 pt-24 pb-12">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold text-foreground">My Dashboard</h1>
              <p className="text-muted-foreground">
                Welcome back! Manage your saved routes and trip history.
              </p>
            </div>
            <Button variant="outline" onClick={signOut}>
              Sign Out
            </Button>
          </div>

          {/* Tabs */}
          <div className="flex gap-4 mb-6 border-b border-border">
            <button
              onClick={() => setActiveTab("saved")}
              className={`pb-4 px-2 font-medium transition-colors ${
                activeTab === "saved"
                  ? "text-primary border-b-2 border-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Saved Routes ({savedRoutes.length})
            </button>
            <button
              onClick={() => setActiveTab("history")}
              className={`pb-4 px-2 font-medium transition-colors ${
                activeTab === "history"
                  ? "text-primary border-b-2 border-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Trip History ({tripHistory.length})
            </button>
          </div>

          {/* Content */}
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : activeTab === "saved" ? (
            <div className="space-y-4">
              {savedRoutes.length === 0 ? (
                <div className="text-center py-12 bg-card rounded-xl border border-border">
                  <MapPin className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    No saved routes yet
                  </h3>
                  <p className="text-muted-foreground">
                    Search for routes and save your favorites for quick access.
                  </p>
                </div>
              ) : (
                savedRoutes.map((route) => (
                  <div
                    key={route.id}
                    className="bg-card rounded-xl p-6 border border-border hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <MapPin className="w-4 h-4 text-transport-bus" />
                          <span className="font-medium text-foreground">{route.origin}</span>
                          <ArrowRight className="w-4 h-4 text-muted-foreground" />
                          <Navigation className="w-4 h-4 text-transport-flight" />
                          <span className="font-medium text-foreground">{route.destination}</span>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {route.route_data.totalDuration}
                          </span>
                          <span>₹{route.route_data.totalPrice.toLocaleString()}</span>
                          <span>{route.route_data.segments.length} segments</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => toggleFavorite(route.id, route.is_favorite)}
                        >
                          <Heart
                            className={`w-5 h-5 ${
                              route.is_favorite
                                ? "fill-destructive text-destructive"
                                : "text-muted-foreground"
                            }`}
                          />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteRoute(route.id)}
                        >
                          <Trash2 className="w-5 h-5 text-muted-foreground hover:text-destructive" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {tripHistory.length === 0 ? (
                <div className="text-center py-12 bg-card rounded-xl border border-border">
                  <Clock className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    No trip history yet
                  </h3>
                  <p className="text-muted-foreground">
                    Your completed trips will appear here.
                  </p>
                </div>
              ) : (
                tripHistory.map((trip) => (
                  <div
                    key={trip.id}
                    className="bg-card rounded-xl p-6 border border-border"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <MapPin className="w-4 h-4 text-transport-bus" />
                          <span className="font-medium text-foreground">{trip.origin}</span>
                          <ArrowRight className="w-4 h-4 text-muted-foreground" />
                          <Navigation className="w-4 h-4 text-transport-flight" />
                          <span className="font-medium text-foreground">{trip.destination}</span>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>
                            {new Date(trip.traveled_at).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                          </span>
                          <span>₹{trip.route_data.totalPrice.toLocaleString()}</span>
                        </div>
                        {trip.notes && (
                          <p className="text-sm text-muted-foreground mt-2">{trip.notes}</p>
                        )}
                      </div>
                      {trip.rating && (
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 fill-transport-taxi text-transport-taxi" />
                          <span className="font-medium text-foreground">{trip.rating}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
