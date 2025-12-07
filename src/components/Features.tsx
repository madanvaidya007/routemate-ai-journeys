import { Route, Clock, RefreshCw, Map, CreditCard, Bell } from "lucide-react";

const features = [
  {
    icon: Route,
    title: "Smart Route Planning",
    description: "AI analyzes thousands of combinations to find your perfect multimodal journey.",
  },
  {
    icon: Clock,
    title: "Real-Time Updates",
    description: "Get instant notifications about delays, platform changes, and gate updates.",
  },
  {
    icon: RefreshCw,
    title: "Dynamic Alternatives",
    description: "If something changes, we automatically suggest the next best option.",
  },
  {
    icon: Map,
    title: "Visual Route Map",
    description: "See your entire journey visualized on an interactive map.",
  },
  {
    icon: CreditCard,
    title: "Unified Booking",
    description: "Book all segments of your journey in one seamless transaction.",
  },
  {
    icon: Bell,
    title: "Smart Reminders",
    description: "Never miss a connection with timely departure reminders.",
  },
];

const Features = () => {
  return (
    <section id="features" className="py-20 bg-background relative overflow-hidden">
      {/* Background Decoration */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-3xl -z-10" />

      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Why Choose RouteMate?
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            We make multimodal travel simple, efficient, and stress-free
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {features.map((feature, index) => (
            <div
              key={feature.title}
              className="group bg-card rounded-2xl p-8 border border-border hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              {/* Icon */}
              <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary group-hover:scale-110 transition-all duration-300">
                <feature.icon className="w-7 h-7 text-primary group-hover:text-primary-foreground transition-colors" />
              </div>

              {/* Content */}
              <h3 className="text-xl font-semibold text-foreground mb-3">
                {feature.title}
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
