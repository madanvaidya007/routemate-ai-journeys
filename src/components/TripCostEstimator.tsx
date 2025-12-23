import { useMemo } from "react";
import { IndianRupee, TrendingUp, TrendingDown } from "lucide-react";
import { Route } from "@/contexts/RouteSearchContext";
import { cn } from "@/lib/utils";

interface TripCostEstimatorProps {
  route: Route;
  className?: string;
}

const TripCostEstimator = ({ route, className }: TripCostEstimatorProps) => {
  const costBreakdown = useMemo(() => {
    const breakdown = route.segments.map((segment) => {
      // Additional estimated costs per mode
      const additionalCosts: Record<string, { food: number; misc: number }> = {
        train: { food: 150, misc: 50 },
        flight: { food: 200, misc: 100 },
        bus: { food: 100, misc: 30 },
        taxi: { food: 0, misc: 20 },
        auto: { food: 0, misc: 10 },
        walk: { food: 0, misc: 0 },
      };

      const extras = additionalCosts[segment.mode.toLowerCase()] || { food: 50, misc: 20 };

      return {
        mode: segment.mode,
        from: segment.from,
        to: segment.to,
        baseFare: segment.price,
        food: extras.food,
        misc: extras.misc,
        total: segment.price + extras.food + extras.misc,
      };
    });

    const totals = breakdown.reduce(
      (acc, item) => ({
        baseFare: acc.baseFare + item.baseFare,
        food: acc.food + item.food,
        misc: acc.misc + item.misc,
        total: acc.total + item.total,
      }),
      { baseFare: 0, food: 0, misc: 0, total: 0 }
    );

    return { breakdown, totals };
  }, [route]);

  const savingsPercent = Math.round(
    ((costBreakdown.totals.total - route.totalPrice) / costBreakdown.totals.total) * 100
  );

  return (
    <div className={cn("bg-card border border-border rounded-xl p-5", className)}>
      <div className="flex items-center gap-2 mb-4">
        <IndianRupee className="w-5 h-5 text-primary" />
        <h3 className="font-semibold text-foreground">Trip Cost Breakdown</h3>
      </div>

      <div className="space-y-3">
        {costBreakdown.breakdown.map((item, index) => (
          <div
            key={index}
            className="flex items-center justify-between py-2 border-b border-border/50 last:border-0"
          >
            <div className="flex items-center gap-2">
              <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary capitalize">
                {item.mode}
              </span>
              <span className="text-sm text-muted-foreground">
                {item.from} → {item.to}
              </span>
            </div>
            <span className="font-medium text-foreground">₹{item.total}</span>
          </div>
        ))}
      </div>

      <div className="mt-4 pt-4 border-t border-border">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground">Base Fares</p>
            <p className="font-medium text-foreground">₹{costBreakdown.totals.baseFare}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Food (est.)</p>
            <p className="font-medium text-foreground">₹{costBreakdown.totals.food}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Misc. (est.)</p>
            <p className="font-medium text-foreground">₹{costBreakdown.totals.misc}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Total Estimate</p>
            <p className="font-bold text-lg text-primary">₹{costBreakdown.totals.total}</p>
          </div>
        </div>

        {savingsPercent < 0 && (
          <div className="mt-3 flex items-center gap-2 text-sm bg-destructive/10 text-destructive px-3 py-2 rounded-lg">
            <TrendingUp className="w-4 h-4" />
            <span>Additional costs add ~{Math.abs(savingsPercent)}% to base fare</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default TripCostEstimator;
