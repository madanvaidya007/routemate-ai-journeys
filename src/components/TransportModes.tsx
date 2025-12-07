import { Car, Bus, Train, Plane, PersonStanding, Bike } from "lucide-react";

const transportModes = [
  {
    icon: Bike,
    name: "Auto",
    description: "First & last mile connectivity",
    color: "bg-transport-auto text-transport-auto-foreground",
    bgLight: "bg-transport-auto/10",
  },
  {
    icon: Car,
    name: "Taxi",
    description: "Comfortable door-to-door rides",
    color: "bg-transport-taxi text-transport-taxi-foreground",
    bgLight: "bg-transport-taxi/10",
  },
  {
    icon: Bus,
    name: "Bus",
    description: "Budget-friendly intercity travel",
    color: "bg-transport-bus text-transport-bus-foreground",
    bgLight: "bg-transport-bus/10",
  },
  {
    icon: Train,
    name: "Train",
    description: "Reliable long-distance journeys",
    color: "bg-transport-train text-transport-train-foreground",
    bgLight: "bg-transport-train/10",
  },
  {
    icon: Plane,
    name: "Flight",
    description: "Fast connections across India",
    color: "bg-transport-flight text-transport-flight-foreground",
    bgLight: "bg-transport-flight/10",
  },
  {
    icon: PersonStanding,
    name: "Walk",
    description: "Short walks between modes",
    color: "bg-transport-walk text-transport-walk-foreground",
    bgLight: "bg-transport-walk/10",
  },
];

const TransportModes = () => {
  return (
    <section id="transport" className="py-20 bg-background">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            All Transport Modes
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            We combine multiple transport options to create the perfect journey for you
          </p>
        </div>

        {/* Transport Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {transportModes.map((mode) => (
            <div
              key={mode.name}
              className="group relative bg-card rounded-xl p-6 border border-border hover:shadow-lg transition-all duration-300 hover:scale-105 cursor-pointer"
            >
              {/* Icon */}
              <div className={`w-14 h-14 rounded-xl ${mode.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                <mode.icon className="w-7 h-7" />
              </div>

              {/* Content */}
              <h3 className="font-semibold text-foreground mb-1">{mode.name}</h3>
              <p className="text-sm text-muted-foreground">{mode.description}</p>

              {/* Hover Glow */}
              <div className={`absolute inset-0 rounded-xl ${mode.bgLight} opacity-0 group-hover:opacity-100 transition-opacity -z-10`} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TransportModes;
