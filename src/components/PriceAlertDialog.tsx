import { useState } from "react";
import { Bell, IndianRupee, Loader2 } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

interface PriceAlertDialogProps {
  savedRouteId: string;
  currentPrice: number;
  origin: string;
  destination: string;
}

const PriceAlertDialog = ({ savedRouteId, currentPrice, origin, destination }: PriceAlertDialogProps) => {
  const [open, setOpen] = useState(false);
  const [targetPrice, setTargetPrice] = useState(Math.round(currentPrice * 0.9).toString());
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();

  const handleCreateAlert = async () => {
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to create price alerts",
        variant: "destructive",
      });
      return;
    }

    const target = parseInt(targetPrice);
    if (isNaN(target) || target <= 0) {
      toast({
        title: "Invalid price",
        description: "Please enter a valid target price",
        variant: "destructive",
      });
      return;
    }

    if (target >= currentPrice) {
      toast({
        title: "Price too high",
        description: "Target price should be lower than current price",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.from("price_alerts").insert([{
        user_id: user.id,
        saved_route_id: savedRouteId,
        target_price: target,
        current_price: currentPrice,
      }]);

      if (error) throw error;

      toast({
        title: "Price alert created!",
        description: `We'll notify you when the price drops to ₹${target.toLocaleString()}`,
      });

      setOpen(false);
    } catch (error) {
      console.error("Error creating alert:", error);
      toast({
        title: "Error",
        description: "Failed to create price alert",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Bell className="w-4 h-4 mr-1" />
          Set Alert
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-primary" />
            Create Price Alert
          </DialogTitle>
          <DialogDescription>
            Get notified when the price for {origin} → {destination} drops below your target.
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-4 py-4">
          <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
            <span className="text-sm text-muted-foreground">Current Price</span>
            <span className="font-semibold text-foreground flex items-center">
              <IndianRupee className="w-4 h-4" />
              {currentPrice.toLocaleString()}
            </span>
          </div>
          
          <div className="grid gap-2">
            <Label htmlFor="target-price">Target Price</Label>
            <div className="relative">
              <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="target-price"
                type="number"
                value={targetPrice}
                onChange={(e) => setTargetPrice(e.target.value)}
                className="pl-9"
                placeholder="Enter target price"
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Suggested: ₹{Math.round(currentPrice * 0.9).toLocaleString()} (10% less)
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleCreateAlert} disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Bell className="w-4 h-4 mr-1" />
                Create Alert
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default PriceAlertDialog;
