import { ArrowRight, MapPin, Navigation, Loader2, CalendarIcon } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Calendar } from "./ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import WeatherWidget from "./WeatherWidget";
import heroImage from "@/assets/hero-travel.jpg";
import { useState } from "react";
import { useRouteSearchContext } from "@/contexts/RouteSearchContext";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

const HeroSection = () => {
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const { searchRoutes, isLoading, travelDate, setTravelDate } = useRouteSearchContext();

  const handleSearch = () => {
    if (origin && destination) {
      searchRoutes(origin, destination);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <img
          src={heroImage}
          alt="Multimodal transport across India"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/90 via-background/70 to-background" />
      </div>

      {/* Glow Effect */}
      <div className="absolute inset-0 z-0" style={{ background: "var(--gradient-glow)" }} />

      {/* Content */}
      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto text-center animate-slide-up">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent text-accent-foreground text-sm font-medium mb-6">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse-slow" />
            AI-Powered Travel Planning for India
          </div>

          {/* Heading */}
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-foreground mb-6 leading-tight">
            Your Complete
            <span className="block text-primary">Journey Planner</span>
          </h1>

          {/* Subtitle */}
          <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
            Travel door-to-door with the perfect mix of auto, taxi, bus, train, and flight. 
            Real-time updates, smart alternatives, and seamless booking.
          </p>

          {/* Search Form */}
          <div className="bg-card/80 backdrop-blur-xl rounded-3xl p-8 shadow-2xl shadow-primary/10 max-w-2xl mx-auto border border-border/50 hover:border-primary/20 transition-all duration-500">
            <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-4 items-center mb-4">
              {/* Origin */}
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-transport-bus" />
                <Input
                  placeholder="From where?"
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={isLoading}
                  className="pl-10 h-12 bg-background border-border text-foreground placeholder:text-muted-foreground"
                />
              </div>

              {/* Arrow */}
              <div className="hidden md:flex items-center justify-center">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <ArrowRight className="w-5 h-5 text-primary" />
                </div>
              </div>

              {/* Destination */}
              <div className="relative">
                <Navigation className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-transport-flight" />
                <Input
                  placeholder="To where?"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={isLoading}
                  className="pl-10 h-12 bg-background border-border text-foreground placeholder:text-muted-foreground"
                />
              </div>
            </div>

            {/* Travel Date Picker */}
            <div className="mb-4">
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    disabled={isLoading}
                    className={cn(
                      "w-full h-12 justify-start text-left font-normal bg-background border-border",
                      !travelDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-5 w-5 text-primary" />
                    {travelDate ? format(travelDate, "EEEE, MMMM d, yyyy") : "Select travel date (optional)"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="center">
                  <Calendar
                    mode="single"
                    selected={travelDate}
                    onSelect={setTravelDate}
                    disabled={(date) => date < new Date()}
                    initialFocus
                    className="p-3 pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* Search Button */}
            <Button
              variant="hero"
              size="xl"
              className="w-full"
              onClick={handleSearch}
              disabled={isLoading || !origin.trim() || !destination.trim()}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Finding Routes...
                </>
              ) : (
                <>
                  Find Best Routes
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </Button>
          </div>

          {/* Weather Widget */}
          {destination && (
            <div className="mt-6 max-w-md mx-auto animate-fade-in">
              <WeatherWidget city={destination} />
            </div>
          )}

          {/* Stats */}
          <div className="flex flex-wrap justify-center gap-8 mt-12">
            {[
              { value: "500+", label: "Cities Covered" },
              { value: "6", label: "Transport Modes" },
              { value: "10K+", label: "Happy Travelers" },
            ].map((stat, index) => (
              <div 
                key={stat.label} 
                className="text-center group hover:scale-110 transition-transform duration-300"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="text-3xl font-bold text-primary group-hover:text-primary/80 transition-colors">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce-subtle">
        <div className="w-6 h-10 rounded-full border-2 border-muted-foreground/30 flex items-start justify-center p-2">
          <div className="w-1.5 h-3 rounded-full bg-primary animate-pulse" />
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
