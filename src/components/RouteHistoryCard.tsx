import { MapPin, Clock, IndianRupee, Star, Trash2 } from "lucide-react";
import { Button } from "./ui/button";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface RouteHistoryCardProps {
  route: {
    id: string;
    origin: string;
    destination: string;
    created_at: string;
    route_data: {
      totalDuration: string;
      totalPrice: number;
      segments: Array<{ mode: string }>;
    };
    is_favorite?: boolean;
  };
  onDelete?: (id: string) => void;
  onSelect?: () => void;
  className?: string;
}

const RouteHistoryCard = ({ route, onDelete, onSelect, className }: RouteHistoryCardProps) => {
  const modes = [...new Set(route.route_data.segments.map((s) => s.mode))];

  return (
    <div
      className={cn(
        "group bg-card border border-border rounded-xl p-4",
        "transition-all duration-300 hover:shadow-lg hover:border-primary/30",
        "cursor-pointer",
        className
      )}
      onClick={onSelect}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
            <MapPin className="w-4 h-4 text-primary" />
            <span className="font-medium text-foreground">{route.origin}</span>
            <span>→</span>
            <span className="font-medium text-foreground">{route.destination}</span>
          </div>

          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              <span>{route.route_data.totalDuration}</span>
            </div>
            <div className="flex items-center gap-1">
              <IndianRupee className="w-3 h-3" />
              <span>₹{route.route_data.totalPrice}</span>
            </div>
            <div className="flex items-center gap-1">
              {modes.slice(0, 3).map((mode, i) => (
                <span
                  key={i}
                  className="px-1.5 py-0.5 rounded bg-primary/10 text-primary text-[10px] capitalize"
                >
                  {mode}
                </span>
              ))}
              {modes.length > 3 && (
                <span className="text-[10px] text-muted-foreground">+{modes.length - 3}</span>
              )}
            </div>
          </div>

          <p className="text-xs text-muted-foreground mt-2">
            Searched {format(new Date(route.created_at), "MMM d, yyyy")}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {route.is_favorite && <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />}
          {onDelete && (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(route.id);
              }}
            >
              <Trash2 className="w-4 h-4 text-destructive" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default RouteHistoryCard;
