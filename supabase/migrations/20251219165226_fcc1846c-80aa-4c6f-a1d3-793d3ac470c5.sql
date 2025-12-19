-- Create price_alerts table
CREATE TABLE public.price_alerts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  saved_route_id UUID NOT NULL REFERENCES public.saved_routes(id) ON DELETE CASCADE,
  target_price INTEGER NOT NULL,
  current_price INTEGER NOT NULL,
  is_triggered BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.price_alerts ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view their own price alerts"
ON public.price_alerts
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own price alerts"
ON public.price_alerts
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own price alerts"
ON public.price_alerts
FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own price alerts"
ON public.price_alerts
FOR DELETE
USING (auth.uid() = user_id);

-- Create trigger for updated_at
CREATE TRIGGER update_price_alerts_updated_at
BEFORE UPDATE ON public.price_alerts
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create shared_routes table for sharing
CREATE TABLE public.shared_routes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  share_code TEXT NOT NULL UNIQUE,
  origin TEXT NOT NULL,
  destination TEXT NOT NULL,
  travel_date DATE,
  route_data JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  expires_at TIMESTAMP WITH TIME ZONE DEFAULT (now() + interval '30 days')
);

-- Enable RLS but allow public read
ALTER TABLE public.shared_routes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view shared routes"
ON public.shared_routes
FOR SELECT
USING (expires_at > now());

CREATE POLICY "Anyone can create shared routes"
ON public.shared_routes
FOR INSERT
WITH CHECK (true);

-- Enable realtime for saved_routes
ALTER PUBLICATION supabase_realtime ADD TABLE public.saved_routes;
ALTER PUBLICATION supabase_realtime ADD TABLE public.price_alerts;