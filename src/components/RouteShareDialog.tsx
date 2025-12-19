import { useState } from "react";
import { Share2, Copy, Twitter, Facebook, MessageCircle, Check, Loader2, Link as LinkIcon } from "lucide-react";
import { Button } from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import { Input } from "./ui/input";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Route } from "@/contexts/RouteSearchContext";

interface RouteShareDialogProps {
  route: Route;
  travelDate?: Date;
}

const RouteShareDialog = ({ route, travelDate }: RouteShareDialogProps) => {
  const [open, setOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const generateShareCode = () => {
    return Math.random().toString(36).substring(2, 10) + Date.now().toString(36);
  };

  const handleGenerateLink = async () => {
    setLoading(true);

    try {
      const shareCode = generateShareCode();
      
      const routeData = JSON.parse(JSON.stringify({
        segments: route.segments,
        totalDuration: route.totalDuration,
        totalPrice: route.totalPrice,
        rating: route.rating,
      }));
      
      const { error } = await supabase.from("shared_routes").insert([{
        share_code: shareCode,
        origin: route.origin,
        destination: route.destination,
        travel_date: travelDate?.toISOString().split('T')[0] || null,
        route_data: routeData,
      }]);

      if (error) throw error;

      const url = `${window.location.origin}/shared/${shareCode}`;
      setShareUrl(url);

      toast({
        title: "Share link created!",
        description: "Link expires in 30 days",
      });
    } catch (error) {
      console.error("Error creating share link:", error);
      toast({
        title: "Error",
        description: "Failed to create share link",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!shareUrl) return;

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({
        title: "Copied!",
        description: "Link copied to clipboard",
      });
    } catch {
      toast({
        title: "Error",
        description: "Failed to copy link",
        variant: "destructive",
      });
    }
  };

  const shareText = `Check out this route from ${route.origin} to ${route.destination} - ₹${route.totalPrice.toLocaleString()} | ${route.totalDuration}`;

  const handleTwitterShare = () => {
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl || '')}`;
    window.open(url, '_blank', 'width=550,height=420');
  };

  const handleFacebookShare = () => {
    const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl || '')}&quote=${encodeURIComponent(shareText)}`;
    window.open(url, '_blank', 'width=550,height=420');
  };

  const handleWhatsAppShare = () => {
    const url = `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${shareUrl || ''}`)}`;
    window.open(url, '_blank');
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Share2 className="w-4 h-4 mr-1" />
          Share
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Share2 className="w-5 h-5 text-primary" />
            Share Route
          </DialogTitle>
          <DialogDescription>
            Share this {route.origin} → {route.destination} route with friends and family.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Route summary */}
          <div className="p-3 bg-muted rounded-lg space-y-1">
            <p className="font-semibold text-foreground">
              {route.origin} → {route.destination}
            </p>
            <p className="text-sm text-muted-foreground">
              {route.totalDuration} • ₹{route.totalPrice.toLocaleString()} • {route.segments.length} segments
            </p>
          </div>

          {/* Generate link button */}
          {!shareUrl && (
            <Button onClick={handleGenerateLink} className="w-full" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <LinkIcon className="w-4 h-4 mr-2" />
                  Generate Share Link
                </>
              )}
            </Button>
          )}

          {/* Share link */}
          {shareUrl && (
            <>
              <div className="flex gap-2">
                <Input value={shareUrl} readOnly className="flex-1 text-sm" />
                <Button variant="outline" onClick={handleCopy}>
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </Button>
              </div>

              {/* Social share buttons */}
              <div className="grid grid-cols-3 gap-2">
                <Button
                  variant="outline"
                  className="flex-col gap-1 h-auto py-3"
                  onClick={handleTwitterShare}
                >
                  <Twitter className="w-5 h-5 text-[#1DA1F2]" />
                  <span className="text-xs">Twitter</span>
                </Button>
                <Button
                  variant="outline"
                  className="flex-col gap-1 h-auto py-3"
                  onClick={handleFacebookShare}
                >
                  <Facebook className="w-5 h-5 text-[#1877F2]" />
                  <span className="text-xs">Facebook</span>
                </Button>
                <Button
                  variant="outline"
                  className="flex-col gap-1 h-auto py-3"
                  onClick={handleWhatsAppShare}
                >
                  <MessageCircle className="w-5 h-5 text-[#25D366]" />
                  <span className="text-xs">WhatsApp</span>
                </Button>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default RouteShareDialog;
