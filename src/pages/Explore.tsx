import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Helmet } from "react-helmet";
import { MapPin, Train, Plane, Bus, Star, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const popularRoutes = [
  {
    from: "Mumbai",
    to: "Goa",
    modes: ["train", "bus", "flight"],
    price: "₹800+",
    duration: "8-12 hrs",
    image: "🏖️",
  },
  {
    from: "Delhi",
    to: "Jaipur",
    modes: ["train", "bus", "taxi"],
    price: "₹500+",
    duration: "4-6 hrs",
    image: "🏰",
  },
  {
    from: "Bangalore",
    to: "Chennai",
    modes: ["train", "bus", "flight"],
    price: "₹600+",
    duration: "5-7 hrs",
    image: "🌊",
  },
  {
    from: "Kolkata",
    to: "Darjeeling",
    modes: ["train", "bus"],
    price: "₹700+",
    duration: "10-14 hrs",
    image: "🏔️",
  },
  {
    from: "Hyderabad",
    to: "Tirupati",
    modes: ["train", "bus", "taxi"],
    price: "₹400+",
    duration: "8-10 hrs",
    image: "🛕",
  },
  {
    from: "Pune",
    to: "Lonavala",
    modes: ["train", "bus", "taxi"],
    price: "₹200+",
    duration: "1-2 hrs",
    image: "⛰️",
  },
];

const destinations = [
  {
    name: "Goa",
    description: "Beaches, nightlife & Portuguese heritage",
    rating: 4.8,
    emoji: "🏖️",
  },
  {
    name: "Rajasthan",
    description: "Royal palaces, forts & desert adventures",
    rating: 4.9,
    emoji: "🏰",
  },
  {
    name: "Kerala",
    description: "Backwaters, hills & Ayurvedic retreats",
    rating: 4.7,
    emoji: "🌴",
  },
  {
    name: "Himachal Pradesh",
    description: "Mountains, trekking & spiritual journeys",
    rating: 4.8,
    emoji: "🏔️",
  },
];

const modeIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  train: Train,
  flight: Plane,
  bus: Bus,
};

const Explore = () => {
  return (
    <>
      <Helmet>
        <title>Explore Routes - RouteMate | Discover India</title>
        <meta
          name="description"
          content="Explore popular travel routes across India. Find the best ways to travel between cities with RouteMate."
        />
      </Helmet>

      <div className="min-h-screen bg-background">
        <Header />

        <main className="pt-24">
          {/* Hero */}
          <section className="py-16 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent" />
            <div className="container mx-auto px-4 relative z-10">
              <div className="max-w-3xl mx-auto text-center">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary mb-6">
                  <MapPin className="w-4 h-4" />
                  <span className="text-sm font-medium">Explore India</span>
                </div>
                <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
                  Popular Routes & Destinations
                </h1>
                <p className="text-lg text-muted-foreground">
                  Discover the most traveled routes and breathtaking destinations across India
                </p>
              </div>
            </div>
          </section>

          {/* Popular Routes */}
          <section className="py-16 bg-muted/30">
            <div className="container mx-auto px-4">
              <h2 className="text-3xl font-bold text-foreground mb-8 text-center">
                Popular Routes
              </h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
                {popularRoutes.map((route, index) => (
                  <div
                    key={index}
                    className="bg-card/80 backdrop-blur-sm rounded-2xl p-6 border border-border/50 hover:border-primary/30 hover:shadow-xl transition-all duration-300 group"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-4xl">{route.image}</span>
                      <div className="flex gap-2">
                        {route.modes.map((mode) => {
                          const Icon = modeIcons[mode];
                          return Icon ? (
                            <div
                              key={mode}
                              className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center"
                            >
                              <Icon className="w-4 h-4 text-primary" />
                            </div>
                          ) : null;
                        })}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-foreground font-semibold mb-2">
                      <span>{route.from}</span>
                      <ArrowRight className="w-4 h-4 text-primary" />
                      <span>{route.to}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <span>From {route.price}</span>
                      <span>{route.duration}</span>
                    </div>
                    <Link to="/app" className="block mt-4">
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full group-hover:bg-primary group-hover:text-primary-foreground transition-colors"
                      >
                        Plan This Route
                      </Button>
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Top Destinations */}
          <section className="py-16">
            <div className="container mx-auto px-4">
              <h2 className="text-3xl font-bold text-foreground mb-8 text-center">
                Top Destinations
              </h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
                {destinations.map((dest) => (
                  <div
                    key={dest.name}
                    className="bg-card rounded-2xl p-6 border border-border/50 hover:border-primary/30 hover:shadow-lg hover:-translate-y-2 transition-all duration-300 text-center group"
                  >
                    <span className="text-5xl block mb-4 group-hover:scale-110 transition-transform duration-300">
                      {dest.emoji}
                    </span>
                    <h3 className="text-xl font-semibold text-foreground mb-2">
                      {dest.name}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-3">
                      {dest.description}
                    </p>
                    <div className="flex items-center justify-center gap-1">
                      <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                      <span className="text-sm font-medium text-foreground">
                        {dest.rating}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* CTA */}
          <section className="py-20 bg-muted/30">
            <div className="container mx-auto px-4">
              <div className="max-w-3xl mx-auto text-center">
                <h2 className="text-3xl font-bold text-foreground mb-4">
                  Ready to Start Your Journey?
                </h2>
                <p className="text-muted-foreground mb-8">
                  Use our AI-powered route planner to find the best way to travel
                </p>
                <Link to="/">
                  <Button variant="hero" size="lg">
                    Plan Your Route
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                </Link>
              </div>
            </div>
          </section>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default Explore;
