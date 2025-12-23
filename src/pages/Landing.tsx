import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Helmet } from "react-helmet";
import { 
  MapPin, 
  Clock, 
  Wallet, 
  Train, 
  Bus, 
  Plane, 
  Car,
  ArrowRight,
  Star,
  Users,
  Route,
  Sparkles,
  Shield,
  Zap,
  Bell,
  Share2,
  TrendingDown,
  CheckCircle2
} from "lucide-react";

const Landing = () => {
  const features = [
    {
      icon: Route,
      title: "Smart Route Planning",
      description: "AI-powered algorithms find the best multimodal routes combining trains, buses, flights, and local transport.",
      gradient: "from-blue-500/20 to-purple-500/20"
    },
    {
      icon: Wallet,
      title: "Price Comparison",
      description: "Compare prices across different transport options and find the most economical journey.",
      gradient: "from-green-500/20 to-emerald-500/20"
    },
    {
      icon: Clock,
      title: "Time Optimization",
      description: "Get the fastest routes with real-time schedule integration and connection optimization.",
      gradient: "from-orange-500/20 to-amber-500/20"
    },
    {
      icon: Shield,
      title: "Secure Booking",
      description: "Book with confidence through our verified partner networks and secure payment systems.",
      gradient: "from-red-500/20 to-pink-500/20"
    }
  ];

  const newFeatures = [
    {
      icon: Bell,
      title: "Price Alerts",
      description: "Get notified when prices drop"
    },
    {
      icon: Share2,
      title: "Route Sharing",
      description: "Share routes with friends"
    },
    {
      icon: TrendingDown,
      title: "Price Tracking",
      description: "Monitor price trends"
    }
  ];

  const transportModes = [
    { icon: Train, label: "Trains", color: "text-blue-500", bg: "bg-blue-500/10" },
    { icon: Bus, label: "Buses", color: "text-green-500", bg: "bg-green-500/10" },
    { icon: Plane, label: "Flights", color: "text-purple-500", bg: "bg-purple-500/10" },
    { icon: Car, label: "Cabs", color: "text-orange-500", bg: "bg-orange-500/10" }
  ];

  const stats = [
    { value: "500+", label: "Cities Connected", icon: MapPin },
    { value: "10K+", label: "Happy Travelers", icon: Users },
    { value: "50K+", label: "Routes Planned", icon: Route },
    { value: "4.8★", label: "User Rating", icon: Star }
  ];

  const testimonials = [
    {
      name: "Priya Sharma",
      location: "Mumbai",
      text: "RouteMate saved me hours of planning for my Bangalore trip. The multimodal suggestions were perfect!",
      rating: 5,
      avatar: "PS"
    },
    {
      name: "Rahul Verma",
      location: "Delhi",
      text: "Best travel planning app I've used. The price comparisons helped me save ₹2000 on my journey.",
      rating: 5,
      avatar: "RV"
    },
    {
      name: "Anita Patel",
      location: "Chennai",
      text: "The AI chatbot answered all my travel queries instantly. Highly recommend!",
      rating: 5,
      avatar: "AP"
    }
  ];

  const benefits = [
    "No hidden fees or charges",
    "Compare all transport modes",
    "Save routes for later",
    "Get price drop alerts",
    "Share with friends & family",
    "24/7 AI travel assistant"
  ];

  return (
    <>
      <Helmet>
        <title>RouteMate - AI-Powered Multimodal Travel Planner for India</title>
        <meta 
          name="description" 
          content="Plan your perfect door-to-door journey across India with RouteMate. Combine auto, taxi, bus, train, and flights for the best travel experience." 
        />
      </Helmet>
      
      <div className="min-h-screen bg-background">
        <Header />
        
        {/* Hero Section */}
        <section className="relative py-20 md:py-32 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-secondary/10" />
          <div className="container mx-auto px-4 relative">
            <div className="max-w-4xl mx-auto text-center">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary mb-6 animate-fade-in">
                <Sparkles className="w-4 h-4" />
                <span className="text-sm font-medium">AI-Powered Travel Planning</span>
              </div>
              
              <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6 animate-fade-in">
                Your Journey, 
                <span className="text-primary"> Perfectly Planned</span>
              </h1>
              
              <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto animate-fade-in">
                Discover the smartest way to travel across India. Combine trains, buses, flights, and local transport 
                for the most efficient door-to-door journeys.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in">
                <Button asChild size="lg" className="text-lg px-8">
                  <Link to="/auth">
                    Get Started Free
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="text-lg px-8">
                  <Link to="/explore">
                    Explore Routes
                  </Link>
                </Button>
              </div>

              {/* Transport Mode Icons */}
              <div className="flex justify-center gap-6 md:gap-8 mt-12">
                {transportModes.map((mode, index) => (
                  <div 
                    key={mode.label}
                    className="flex flex-col items-center gap-2 animate-fade-in group cursor-pointer"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <div className={`p-4 rounded-2xl ${mode.bg} ${mode.color} group-hover:scale-110 transition-transform duration-300`}>
                      <mode.icon className="w-6 h-6" />
                    </div>
                    <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">{mode.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* New Features Banner */}
        <section className="py-6 bg-primary/10 border-y border-primary/20">
          <div className="container mx-auto px-4">
            <div className="flex flex-wrap items-center justify-center gap-6 md:gap-12">
              <span className="text-sm font-medium text-primary">New Features:</span>
              {newFeatures.map((feature) => (
                <div key={feature.title} className="flex items-center gap-2 text-sm">
                  <feature.icon className="w-4 h-4 text-primary" />
                  <span className="text-foreground font-medium">{feature.title}</span>
                  <span className="text-muted-foreground hidden sm:inline">- {feature.description}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-16 border-b border-border bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {stats.map((stat, index) => (
                <div 
                  key={stat.label} 
                  className="text-center animate-fade-in group"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform duration-300">
                    <stat.icon className="w-6 h-6 text-primary" />
                  </div>
                  <div className="text-3xl md:text-4xl font-bold text-foreground mb-1">
                    {stat.value}
                  </div>
                  <div className="text-sm text-muted-foreground">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                Why Choose RouteMate?
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Experience the future of travel planning with our intelligent features
              </p>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map((feature, index) => (
                <Card 
                  key={feature.title}
                  className={`group bg-gradient-to-br ${feature.gradient} backdrop-blur-sm border-border/50 hover:border-primary/50 transition-all duration-300 hover:shadow-xl hover:-translate-y-2 animate-fade-in overflow-hidden`}
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <CardContent className="p-6 relative">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2" />
                    <div className="relative">
                      <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-300">
                        <feature.icon className="w-7 h-7 text-primary group-hover:text-primary-foreground transition-colors" />
                      </div>
                      <h3 className="text-lg font-semibold text-foreground mb-2">
                        {feature.title}
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {feature.description}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="py-20 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                Plan Your Trip in 3 Easy Steps
              </h2>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
              {[
                { step: "1", title: "Enter Your Journey", desc: "Tell us your origin and destination" },
                { step: "2", title: "Compare Options", desc: "View multimodal routes with prices" },
                { step: "3", title: "Book & Travel", desc: "Select and book your preferred route" }
              ].map((item, index) => (
                <div 
                  key={item.step}
                  className="text-center animate-fade-in"
                  style={{ animationDelay: `${index * 150}ms` }}
                >
                  <div className="w-16 h-16 rounded-full bg-primary text-primary-foreground text-2xl font-bold flex items-center justify-center mx-auto mb-4">
                    {item.step}
                  </div>
                  <h3 className="text-xl font-semibold text-foreground mb-2">{item.title}</h3>
                  <p className="text-muted-foreground">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                Loved by Travelers
              </h2>
              <p className="text-muted-foreground">See what our users have to say</p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {testimonials.map((testimonial, index) => (
                <Card 
                  key={testimonial.name}
                  className="bg-card/50 backdrop-blur-sm border-border/50 animate-fade-in"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <CardContent className="p-6">
                    <div className="flex gap-1 mb-4">
                      {Array.from({ length: testimonial.rating }).map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-yellow-500 text-yellow-500" />
                      ))}
                    </div>
                    <p className="text-muted-foreground mb-4">"{testimonial.text}"</p>
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                        <Users className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <div className="font-medium text-foreground">{testimonial.name}</div>
                        <div className="text-sm text-muted-foreground">{testimonial.location}</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-primary/5">
          <div className="container mx-auto px-4 text-center">
            <div className="max-w-2xl mx-auto">
              <Zap className="w-12 h-12 text-primary mx-auto mb-6" />
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                Ready to Plan Your Next Journey?
              </h2>
              <p className="text-muted-foreground mb-8">
                Join thousands of travelers who trust RouteMate for their travel planning needs.
              </p>
              <Button asChild size="lg" className="text-lg px-8">
                <Link to="/auth">
                  Start Planning Now
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Link>
              </Button>
            </div>
          </div>
        </section>

        <Footer />
      </div>
    </>
  );
};

export default Landing;
