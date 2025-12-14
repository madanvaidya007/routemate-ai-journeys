import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import Features from "@/components/Features";
import HowItWorks from "@/components/HowItWorks";
import TransportModes from "@/components/TransportModes";
import RouteResults from "@/components/RouteResults";
import RouteMap from "@/components/RouteMap";
import Footer from "@/components/Footer";
import { Helmet } from "react-helmet";
import { RouteSearchProvider } from "@/contexts/RouteSearchContext";

const Index = () => {
  return (
    <>
      <Helmet>
        <title>RouteMate - AI-Powered Multimodal Travel Planner for India</title>
        <meta 
          name="description" 
          content="Plan your perfect door-to-door journey across India with RouteMate. Combine auto, taxi, bus, train, and flights for the best travel experience." 
        />
        <meta name="keywords" content="travel planner, multimodal travel, India travel, train booking, flight booking, bus booking" />
        <link rel="canonical" href="https://routemate.in" />
      </Helmet>
      
      <RouteSearchProvider>
        <div className="min-h-screen bg-background">
          <Header />
          <main>
            <HeroSection />
            <Features />
            <HowItWorks />
            <TransportModes />
            
            {/* Map Section */}
            <section className="py-20 bg-background">
              <div className="container mx-auto px-4">
                <div className="text-center mb-12">
                  <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                    Visualize Your Journey
                  </h2>
                  <p className="text-muted-foreground max-w-2xl mx-auto">
                    See your complete route on an interactive map with each transport segment highlighted
                  </p>
                </div>
                <RouteMap className="h-[500px] max-w-5xl mx-auto" />
              </div>
            </section>
            
            <RouteResults />
          </main>
          <Footer />
        </div>
      </RouteSearchProvider>
    </>
  );
};

export default Index;
