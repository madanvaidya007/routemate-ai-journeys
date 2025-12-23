import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { 
  Heart, Trash2, Clock, MapPin, Navigation, Star, ArrowRight, 
  Bell, BellOff, Route, Calendar, TrendingDown, Sparkles,
  ChevronRight, Plus
} from "lucide-react";
import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PriceAlertDialog from "@/components/PriceAlertDialog";
import InteractiveTimeline from "@/components/InteractiveTimeline";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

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

interface PriceAlert {
  id: string;
  saved_route_id: string;
  target_price: number;
  current_price: number;
  is_triggered: boolean;
  created_at: string;
}

const Dashboard = () => {
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  const [savedRoutes, setSavedRoutes] = useState<SavedRoute[]>([]);
  const [tripHistory, setTripHistory] = useState<TripHistoryItem[]>([]);
  const [priceAlerts, setPriceAlerts] = useState<PriceAlert[]>([]);
  const [activeTab, setActiveTab] = useState<"saved" | "history" | "alerts">("saved");
  const [loading, setLoading] = useState(true);
  const [selectedRoute, setSelectedRoute] = useState<SavedRoute | null>(null);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    try {
      const [routesRes, historyRes, alertsRes] = await Promise.all([
        supabase.from("saved_routes").select("*").order("created_at", { ascending: false }),
        supabase.from("trip_history").select("*").order("traveled_at", { ascending: false }),
        supabase.from("price_alerts").select("*").order("created_at", { ascending: false }),
      ]);

      if (routesRes.error) throw routesRes.error;
      if (historyRes.error) throw historyRes.error;
      if (alertsRes.error) throw alertsRes.error;

      setSavedRoutes((routesRes.data || []).map(r => ({
        ...r,
        route_data: r.route_data as SavedRoute['route_data']
      })));
      setTripHistory((historyRes.data || []).map(h => ({
        ...h,
        route_data: h.route_data as TripHistoryItem['route_data']
      })));
      setPriceAlerts(alertsRes.data || []);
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
      toast({ title: "Route deleted" });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete route",
        variant: "destructive",
      });
    }
  };

  const deleteAlert = async (alertId: string) => {
    try {
      const { error } = await supabase.from("price_alerts").delete().eq("id", alertId);
      if (error) throw error;
      setPriceAlerts((prev) => prev.filter((a) => a.id !== alertId));
      toast({ title: "Alert removed" });
    } catch (error) {
      toast({ title: "Error", description: "Failed to delete alert", variant: "destructive" });
    }
  };

  const getRouteForAlert = (alertId: string) => {
    const alert = priceAlerts.find(a => a.id === alertId);
    return savedRoutes.find(r => r.id === alert?.saved_route_id);
  };

  const stats = {
    totalRoutes: savedRoutes.length,
    favorites: savedRoutes.filter(r => r.is_favorite).length,
    trips: tripHistory.length,
    alerts: priceAlerts.filter(a => !a.is_triggered).length,
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 pt-24 pb-12">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">My Dashboard</h1>
              <p className="text-muted-foreground">
                Manage your saved routes, trip history, and price alerts.
              </p>
            </div>
            <div className="flex gap-3">
              <Button asChild>
                <Link to="/app">
                  <Plus className="w-4 h-4 mr-2" />
                  Plan New Trip
                </Link>
              </Button>
              <Button variant="outline" onClick={signOut}>
                Sign Out
              </Button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[
              { label: "Saved Routes", value: stats.totalRoutes, icon: Route, color: "text-primary" },
              { label: "Favorites", value: stats.favorites, icon: Heart, color: "text-destructive" },
              { label: "Trips Taken", value: stats.trips, icon: Calendar, color: "text-transport-flight" },
              { label: "Active Alerts", value: stats.alerts, icon: Bell, color: "text-transport-taxi" },
            ].map((stat) => (
              <Card key={stat.label} className="bg-card/50 backdrop-blur-sm border-border/50">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">{stat.label}</p>
                      <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                    </div>
                    <stat.icon className={`w-8 h-8 ${stat.color} opacity-80`} />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Tabs */}
          <div className="flex gap-1 mb-6 p-1 bg-muted/50 rounded-lg w-fit">
            {[
              { id: "saved", label: "Saved Routes", count: savedRoutes.length },
              { id: "history", label: "Trip History", count: tripHistory.length },
              { id: "alerts", label: "Price Alerts", count: priceAlerts.length },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`px-4 py-2 rounded-md font-medium text-sm transition-all ${
                  activeTab === tab.id
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab.label}
                <Badge variant="secondary" className="ml-2 text-xs">
                  {tab.count}
                </Badge>
              </button>
            ))}
          </div>

          {/* Content */}
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="text-center">
                <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                <p className="text-muted-foreground">Loading your data...</p>
              </div>
            </div>
          ) : (
            <>
              {/* Saved Routes Tab */}
              {activeTab === "saved" && (
                <div className="grid gap-4 md:grid-cols-2">
                  {savedRoutes.length === 0 ? (
                    <Card className="col-span-full bg-card/50 border-dashed">
                      <CardContent className="py-12 text-center">
                        <Route className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-foreground mb-2">No saved routes yet</h3>
                        <p className="text-muted-foreground mb-4">
                          Search for routes and save your favorites for quick access.
                        </p>
                        <Button asChild>
                          <Link to="/app">Plan Your First Trip</Link>
                        </Button>
                      </CardContent>
                    </Card>
                  ) : (
                    savedRoutes.map((route) => (
                      <Card 
                        key={route.id} 
                        className="group bg-card hover:shadow-lg transition-all duration-300 hover:border-primary/50"
                      >
                        <CardContent className="p-5">
                          <div className="flex items-start justify-between gap-4 mb-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="font-semibold text-foreground">{route.origin}</span>
                                <ArrowRight className="w-4 h-4 text-primary" />
                                <span className="font-semibold text-foreground">{route.destination}</span>
                              </div>
                              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                                <span className="flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  {route.route_data.totalDuration}
                                </span>
                                <span>₹{route.route_data.totalPrice.toLocaleString()}</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => toggleFavorite(route.id, route.is_favorite)}
                              >
                                <Heart className={`w-4 h-4 ${route.is_favorite ? "fill-destructive text-destructive" : "text-muted-foreground"}`} />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => deleteRoute(route.id)}
                              >
                                <Trash2 className="w-4 h-4 text-muted-foreground hover:text-destructive" />
                              </Button>
                            </div>
                          </div>

                          {/* Segment badges */}
                          <div className="flex flex-wrap gap-1 mb-4">
                            {route.route_data.segments.map((seg, i) => (
                              <Badge key={i} variant="outline" className="text-xs capitalize">
                                {seg.mode}
                              </Badge>
                            ))}
                          </div>

                          {/* Actions */}
                          <div className="flex gap-2 pt-3 border-t border-border">
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button variant="outline" size="sm" className="flex-1" onClick={() => setSelectedRoute(route)}>
                                  <Sparkles className="w-3 h-3 mr-1" />
                                  View Timeline
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
                                <DialogHeader>
                                  <DialogTitle>{route.origin} → {route.destination}</DialogTitle>
                                </DialogHeader>
                                <InteractiveTimeline segments={route.route_data.segments} />
                              </DialogContent>
                            </Dialog>
                            <PriceAlertDialog
                              savedRouteId={route.id}
                              currentPrice={route.route_data.totalPrice}
                              origin={route.origin}
                              destination={route.destination}
                            />
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              )}

              {/* Trip History Tab */}
              {activeTab === "history" && (
                <div className="space-y-4">
                  {tripHistory.length === 0 ? (
                    <Card className="bg-card/50 border-dashed">
                      <CardContent className="py-12 text-center">
                        <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-foreground mb-2">No trip history yet</h3>
                        <p className="text-muted-foreground">Your completed trips will appear here.</p>
                      </CardContent>
                    </Card>
                  ) : (
                    tripHistory.map((trip) => (
                      <Card key={trip.id} className="bg-card hover:shadow-md transition-shadow">
                        <CardContent className="p-5">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <MapPin className="w-4 h-4 text-transport-bus" />
                                <span className="font-medium text-foreground">{trip.origin}</span>
                                <ArrowRight className="w-4 h-4 text-muted-foreground" />
                                <Navigation className="w-4 h-4 text-transport-flight" />
                                <span className="font-medium text-foreground">{trip.destination}</span>
                              </div>
                              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                <span className="flex items-center gap-1">
                                  <Calendar className="w-3 h-3" />
                                  {new Date(trip.traveled_at).toLocaleDateString("en-IN", {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                  })}
                                </span>
                                <span>₹{trip.route_data.totalPrice.toLocaleString()}</span>
                                <span>{trip.route_data.totalDuration}</span>
                              </div>
                              {trip.notes && (
                                <p className="text-sm text-muted-foreground mt-2 italic">"{trip.notes}"</p>
                              )}
                            </div>
                            {trip.rating && (
                              <div className="flex items-center gap-1 px-3 py-1 bg-transport-taxi/10 rounded-full">
                                <Star className="w-4 h-4 fill-transport-taxi text-transport-taxi" />
                                <span className="font-medium text-foreground">{trip.rating}</span>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              )}

              {/* Price Alerts Tab */}
              {activeTab === "alerts" && (
                <div className="space-y-4">
                  {priceAlerts.length === 0 ? (
                    <Card className="bg-card/50 border-dashed">
                      <CardContent className="py-12 text-center">
                        <Bell className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-foreground mb-2">No price alerts</h3>
                        <p className="text-muted-foreground">
                          Set alerts on saved routes to get notified when prices drop.
                        </p>
                      </CardContent>
                    </Card>
                  ) : (
                    priceAlerts.map((alert) => {
                      const route = getRouteForAlert(alert.id);
                      const savings = alert.current_price - alert.target_price;
                      
                      return (
                        <Card 
                          key={alert.id} 
                          className={`bg-card hover:shadow-md transition-shadow ${alert.is_triggered ? 'border-green-500/50' : ''}`}
                        >
                          <CardContent className="p-5">
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  {alert.is_triggered ? (
                                    <Badge className="bg-green-500/10 text-green-500 border-green-500/30">
                                      <TrendingDown className="w-3 h-3 mr-1" />
                                      Price Dropped!
                                    </Badge>
                                  ) : (
                                    <Badge variant="secondary">
                                      <Bell className="w-3 h-3 mr-1" />
                                      Monitoring
                                    </Badge>
                                  )}
                                </div>
                                {route && (
                                  <p className="font-medium text-foreground mb-1">
                                    {route.origin} → {route.destination}
                                  </p>
                                )}
                                <div className="flex items-center gap-4 text-sm">
                                  <span className="text-muted-foreground">
                                    Current: ₹{alert.current_price.toLocaleString()}
                                  </span>
                                  <span className="text-primary font-medium">
                                    Target: ₹{alert.target_price.toLocaleString()}
                                  </span>
                                  <span className="text-green-500 text-xs">
                                    Save ₹{savings.toLocaleString()}
                                  </span>
                                </div>
                              </div>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => deleteAlert(alert.id)}
                              >
                                <BellOff className="w-4 h-4 text-muted-foreground hover:text-destructive" />
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default Dashboard;
