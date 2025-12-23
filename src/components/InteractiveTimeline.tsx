import { useState } from "react";
import { 
  Train, Bus, Plane, Car, Bike, PersonStanding, 
  Clock, MapPin, IndianRupee, ChevronDown, ChevronUp,
  Navigation
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Segment {
  mode: string;
  from: string;
  to: string;
  duration: string;
  price: number;
  departureTime?: string;
  arrivalTime?: string;
}

interface InteractiveTimelineProps {
  segments: Segment[];
  className?: string;
}

const transportIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  auto: Bike,
  taxi: Car,
  train: Train,
  flight: Plane,
  bus: Bus,
  walk: PersonStanding,
};

const transportColors: Record<string, { bg: string; border: string; text: string }> = {
  auto: { bg: "bg-amber-500/10", border: "border-amber-500", text: "text-amber-500" },
  taxi: { bg: "bg-yellow-500/10", border: "border-yellow-500", text: "text-yellow-500" },
  train: { bg: "bg-blue-500/10", border: "border-blue-500", text: "text-blue-500" },
  flight: { bg: "bg-purple-500/10", border: "border-purple-500", text: "text-purple-500" },
  bus: { bg: "bg-green-500/10", border: "border-green-500", text: "text-green-500" },
  walk: { bg: "bg-gray-500/10", border: "border-gray-500", text: "text-gray-500" },
};

const InteractiveTimeline = ({ segments, className }: InteractiveTimelineProps) => {
  const [expandedSegment, setExpandedSegment] = useState<number | null>(null);

  const toggleSegment = (index: number) => {
    setExpandedSegment(expandedSegment === index ? null : index);
  };

  // Generate mock times based on duration
  const generateTimes = (index: number, duration: string) => {
    const baseHour = 6 + index * 3;
    const hours = parseInt(duration) || 2;
    const departureTime = `${String(baseHour % 24).padStart(2, '0')}:00`;
    const arrivalTime = `${String((baseHour + hours) % 24).padStart(2, '0')}:00`;
    return { departureTime, arrivalTime };
  };

  return (
    <div className={cn("relative", className)}>
      {/* Timeline line */}
      <div className="absolute left-6 top-8 bottom-8 w-0.5 bg-gradient-to-b from-primary via-primary/50 to-primary/20" />
      
      <div className="space-y-0">
        {segments.map((segment, index) => {
          const Icon = transportIcons[segment.mode] || PersonStanding;
          const colors = transportColors[segment.mode] || transportColors.walk;
          const isExpanded = expandedSegment === index;
          const times = generateTimes(index, segment.duration);
          const isFirst = index === 0;
          const isLast = index === segments.length - 1;

          return (
            <div key={index} className="relative">
              {/* Departure Point */}
              <div className="flex items-start gap-4 pb-2">
                <div className={cn(
                  "relative z-10 w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all duration-300",
                  colors.bg,
                  colors.border,
                  isExpanded && "scale-110 shadow-lg"
                )}>
                  <Icon className={cn("w-5 h-5", colors.text)} />
                </div>
                
                <div className="flex-1 pt-1">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-muted-foreground" />
                        <span className="font-semibold text-foreground">{segment.from}</span>
                        {isFirst && (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">
                            Start
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mt-0.5">
                        Depart at {times.departureTime}
                      </p>
                    </div>
                    <button
                      onClick={() => toggleSegment(index)}
                      className="p-2 hover:bg-muted rounded-lg transition-colors"
                    >
                      {isExpanded ? (
                        <ChevronUp className="w-5 h-5 text-muted-foreground" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-muted-foreground" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Segment Details (Expandable) */}
              <div className={cn(
                "ml-16 overflow-hidden transition-all duration-300",
                isExpanded ? "max-h-48 opacity-100 mb-4" : "max-h-0 opacity-0"
              )}>
                <div className={cn(
                  "p-4 rounded-xl border",
                  colors.bg,
                  colors.border
                )}>
                  <div className="flex items-center gap-3 mb-3">
                    <Icon className={cn("w-6 h-6", colors.text)} />
                    <span className="font-medium text-foreground capitalize">{segment.mode}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-muted-foreground" />
                      <span className="text-foreground">{segment.duration}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <IndianRupee className="w-4 h-4 text-muted-foreground" />
                      <span className="text-foreground font-semibold">₹{segment.price.toLocaleString()}</span>
                    </div>
                  </div>
                  <div className="mt-3 pt-3 border-t border-border/50">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Navigation className="w-4 h-4" />
                      <span>{segment.from} → {segment.to}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Travel line indicator */}
              <div className="ml-6 pl-10 py-3 border-l-2 border-dashed border-muted-foreground/30">
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <div className={cn(
                    "px-3 py-1 rounded-full text-xs font-medium",
                    colors.bg,
                    colors.text
                  )}>
                    {segment.duration} by {segment.mode}
                  </div>
                  <span>•</span>
                  <span>₹{segment.price.toLocaleString()}</span>
                </div>
              </div>

              {/* Arrival Point (only for last segment) */}
              {isLast && (
                <div className="flex items-start gap-4 pt-2">
                  <div className="relative z-10 w-12 h-12 rounded-full flex items-center justify-center border-2 bg-primary/10 border-primary">
                    <Navigation className="w-5 h-5 text-primary" />
                  </div>
                  
                  <div className="flex-1 pt-1">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-primary" />
                      <span className="font-semibold text-foreground">{segment.to}</span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">
                        Destination
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-0.5">
                      Arrive at {times.arrivalTime}
                    </p>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default InteractiveTimeline;
