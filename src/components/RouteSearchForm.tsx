import { useState } from "react";
import { MapPin, Navigation, Search, Loader2 } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";

interface RouteSearchFormProps {
  onSearch: (origin: string, destination: string) => void;
  isLoading: boolean;
}

const RouteSearchForm = ({ onSearch, isLoading }: RouteSearchFormProps) => {
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(origin, destination);
  };

  const popularRoutes = [
    { from: "Mumbai", to: "Delhi" },
    { from: "Bangalore", to: "Chennai" },
    { from: "Kolkata", to: "Hyderabad" },
  ];

  return (
    <div className="w-full max-w-3xl mx-auto">
      <form onSubmit={handleSubmit} className="bg-card rounded-2xl p-6 border border-border shadow-lg">
        <div className="grid grid-cols-1 md:grid-cols-[1fr,1fr,auto] gap-4">
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="From (e.g., Mumbai)"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              className="pl-10 h-12"
              disabled={isLoading}
            />
          </div>
          <div className="relative">
            <Navigation className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="To (e.g., Delhi)"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="pl-10 h-12"
              disabled={isLoading}
            />
          </div>
          <Button 
            type="submit" 
            variant="hero" 
            className="h-12 px-8"
            disabled={isLoading || !origin.trim() || !destination.trim()}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Planning...
              </>
            ) : (
              <>
                <Search className="w-5 h-5" />
                Find Routes
              </>
            )}
          </Button>
        </div>

        {/* Quick search suggestions */}
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="text-sm text-muted-foreground">Popular:</span>
          {popularRoutes.map((route) => (
            <button
              key={`${route.from}-${route.to}`}
              type="button"
              onClick={() => {
                setOrigin(route.from);
                setDestination(route.to);
              }}
              className="text-sm text-primary hover:underline"
              disabled={isLoading}
            >
              {route.from} → {route.to}
            </button>
          ))}
        </div>
      </form>
    </div>
  );
};

export default RouteSearchForm;
