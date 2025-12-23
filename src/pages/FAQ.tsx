import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Helmet } from "react-helmet";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { HelpCircle, Search, MessageCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Link } from "react-router-dom";

const faqCategories = [
  {
    title: "Getting Started",
    faqs: [
      {
        question: "How does RouteMate work?",
        answer: "RouteMate uses AI to analyze thousands of travel combinations across different transport modes (train, bus, flight, taxi, auto) to find the best routes for your journey. Simply enter your origin, destination, and travel date, and we'll show you optimized options based on time, cost, and convenience.",
      },
      {
        question: "Is RouteMate free to use?",
        answer: "Yes! RouteMate is completely free for route planning and comparison. We don't charge any fees for finding routes. You only pay for the actual tickets when booking through our partner platforms like IRCTC, MakeMyTrip, or RedBus.",
      },
      {
        question: "Do I need to create an account?",
        answer: "No, you can search and view routes without an account. However, creating a free account lets you save favorite routes, set price alerts, and access your trip history across devices.",
      },
    ],
  },
  {
    title: "Booking & Payments",
    faqs: [
      {
        question: "How do I book tickets through RouteMate?",
        answer: "When you select a route, you'll see booking options for each segment. Click on the booking button to be redirected to the official booking platform (IRCTC for trains, airline websites for flights, RedBus for buses). We don't handle payments directly to ensure maximum security.",
      },
      {
        question: "Can I book the entire journey in one go?",
        answer: "Currently, each segment needs to be booked separately through the respective platforms. We're working on unified booking that will allow you to book your entire multimodal journey in a single transaction. Stay tuned!",
      },
      {
        question: "Are the prices shown accurate?",
        answer: "We show estimated prices based on the latest available data. Actual prices may vary based on availability, demand, and booking time. Always verify the final price on the booking platform before completing your purchase.",
      },
    ],
  },
  {
    title: "Route Planning",
    faqs: [
      {
        question: "What transport modes does RouteMate support?",
        answer: "RouteMate supports 6 transport modes: Train (including metro), Flight, Bus, Taxi/Cab, Auto-rickshaw, and Walking. Our AI combines these intelligently to create door-to-door routes optimized for your preferences.",
      },
      {
        question: "How accurate are the travel time estimates?",
        answer: "Our travel time estimates include buffer time for connections and account for typical delays. However, actual times can vary due to traffic, weather, or operational issues. We recommend adding extra time for important journeys.",
      },
      {
        question: "Can I compare different route options?",
        answer: "Yes! You can compare up to 3 routes side-by-side. Click the 'Compare' button on any route to add it to your comparison. This helps you evaluate trade-offs between time, cost, and convenience.",
      },
      {
        question: "Does RouteMate show real-time availability?",
        answer: "We integrate with partner platforms to show general availability. However, for real-time seat availability and exact pricing, you'll need to check on the booking platform. Our 'Book Now' buttons take you directly to the relevant pages.",
      },
    ],
  },
  {
    title: "Account & Settings",
    faqs: [
      {
        question: "How do I save a route for later?",
        answer: "Click the 'Save Route' button on any route result. Saved routes appear in your Dashboard where you can view, compare, or set price alerts for them. You need to be logged in to save routes.",
      },
      {
        question: "What are price alerts?",
        answer: "Price alerts notify you when the price for a saved route drops below your target price. Set a target price on any saved route, and we'll email you when prices fall to that level or lower.",
      },
      {
        question: "Can I share my route with others?",
        answer: "Yes! Click the 'Share' button on any route to generate a shareable link. Recipients can view the complete route details without needing an account. Shared links expire after 30 days.",
      },
    ],
  },
  {
    title: "Troubleshooting",
    faqs: [
      {
        question: "Why can't I find routes for my journey?",
        answer: "Some remote locations may not have direct transport options. Try entering nearby major cities or transport hubs. Also ensure you've spelled the location names correctly. If issues persist, contact our support team.",
      },
      {
        question: "The website is loading slowly. What should I do?",
        answer: "Try refreshing the page or clearing your browser cache. If you're on a slow connection, the map features may take longer to load. For the best experience, use a modern browser like Chrome, Firefox, or Safari.",
      },
      {
        question: "How do I report an incorrect route or price?",
        answer: "We appreciate your feedback! Use the 'Contact' page to report any issues. Include details about the route, the error you noticed, and when you searched. We'll investigate and update our data accordingly.",
      },
    ],
  },
];

const FAQ = () => {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredCategories = faqCategories.map((category) => ({
    ...category,
    faqs: category.faqs.filter(
      (faq) =>
        faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
    ),
  })).filter((category) => category.faqs.length > 0);

  return (
    <>
      <Helmet>
        <title>FAQ - RouteMate | Frequently Asked Questions</title>
        <meta
          name="description"
          content="Find answers to common questions about RouteMate's travel planning features, booking process, and account management."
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
                  <HelpCircle className="w-4 h-4" />
                  <span className="text-sm font-medium">Help Center</span>
                </div>
                <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
                  Frequently Asked Questions
                </h1>
                <p className="text-lg text-muted-foreground mb-8">
                  Find quick answers to common questions about using RouteMate
                </p>

                {/* Search */}
                <div className="relative max-w-xl mx-auto">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    placeholder="Search FAQs..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-12 h-12 bg-card border-border"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* FAQ Content */}
          <section className="py-16">
            <div className="container mx-auto px-4">
              <div className="max-w-3xl mx-auto">
                {filteredCategories.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-muted-foreground">No FAQs match your search. Try different keywords.</p>
                  </div>
                ) : (
                  <div className="space-y-8">
                    {filteredCategories.map((category) => (
                      <div key={category.title}>
                        <h2 className="text-xl font-semibold text-foreground mb-4">
                          {category.title}
                        </h2>
                        <Accordion type="single" collapsible className="space-y-3">
                          {category.faqs.map((faq, index) => (
                            <AccordionItem
                              key={index}
                              value={`${category.title}-${index}`}
                              className="bg-card/80 backdrop-blur-sm border border-border/50 rounded-xl px-6 data-[state=open]:border-primary/30"
                            >
                              <AccordionTrigger className="text-left hover:no-underline py-4">
                                <span className="font-medium text-foreground pr-4">
                                  {faq.question}
                                </span>
                              </AccordionTrigger>
                              <AccordionContent className="text-muted-foreground pb-4">
                                {faq.answer}
                              </AccordionContent>
                            </AccordionItem>
                          ))}
                        </Accordion>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Still Have Questions */}
          <section className="py-16 bg-muted/30">
            <div className="container mx-auto px-4">
              <div className="max-w-2xl mx-auto text-center">
                <MessageCircle className="w-12 h-12 text-primary mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-foreground mb-4">
                  Still Have Questions?
                </h2>
                <p className="text-muted-foreground mb-6">
                  Can't find what you're looking for? Our support team is here to help!
                </p>
                <Link to="/contact">
                  <Button variant="hero" size="lg">
                    Contact Support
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

export default FAQ;
