import { Search, Route, CreditCard, Navigation } from "lucide-react";

const steps = [
  {
    icon: Search,
    step: "01",
    title: "Enter Your Journey",
    description: "Tell us where you're starting from and where you want to go.",
  },
  {
    icon: Route,
    step: "02",
    title: "Get Smart Routes",
    description: "Our AI finds the best combinations of transport modes for you.",
  },
  {
    icon: CreditCard,
    step: "03",
    title: "Book Seamlessly",
    description: "Choose your preferred route and book all segments in one go.",
  },
  {
    icon: Navigation,
    step: "04",
    title: "Travel with Confidence",
    description: "Get real-time updates and alternatives throughout your journey.",
  },
];

const HowItWorks = () => {
  return (
    <section id="how-it-works" className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            How It Works
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Plan your perfect journey in four simple steps
          </p>
        </div>

        {/* Steps */}
        <div className="relative max-w-5xl mx-auto">
          {/* Connection Line */}
          <div className="hidden lg:block absolute top-1/2 left-0 right-0 h-0.5 bg-border -translate-y-1/2" />

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((item, index) => (
              <div key={item.step} className="relative group">
                {/* Card */}
                <div className="bg-card/80 backdrop-blur-sm rounded-2xl p-6 border border-border/50 text-center hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5 transition-all duration-500 hover:-translate-y-2 relative z-10">
                  {/* Step Number */}
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-gradient-to-br from-primary to-primary/80 text-primary-foreground text-sm font-bold flex items-center justify-center shadow-lg shadow-primary/30">
                    {index + 1}
                  </div>

                  {/* Icon */}
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center mx-auto mt-4 mb-4 group-hover:scale-110 transition-transform duration-500">
                    <item.icon className="w-8 h-8 text-primary" />
                  </div>

                  {/* Content */}
                  <h3 className="text-lg font-semibold text-foreground mb-2 group-hover:text-primary transition-colors duration-300">
                    {item.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
