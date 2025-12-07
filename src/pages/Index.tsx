import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import Features from "@/components/Features";
import HowItWorks from "@/components/HowItWorks";
import TransportModes from "@/components/TransportModes";
import RouteResults from "@/components/RouteResults";
import Footer from "@/components/Footer";
import { Helmet } from "react-helmet";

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
      
      <div className="min-h-screen bg-background">
        <Header />
        <main>
          <HeroSection />
          <Features />
          <HowItWorks />
          <TransportModes />
          <RouteResults />
        </main>
        <Footer />
      </div>
    </>
  );
};

export default Index;
