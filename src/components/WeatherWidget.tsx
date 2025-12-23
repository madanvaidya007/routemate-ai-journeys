import { useState, useEffect } from "react";
import { Cloud, Thermometer, Droplets } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

interface WeatherData {
  city: string;
  temp: number;
  condition: string;
  humidity: number;
  icon: string;
}

interface WeatherWidgetProps {
  city: string;
  className?: string;
}

const WeatherWidget = ({ city, className }: WeatherWidgetProps) => {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!city) return;

    const fetchWeather = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase.functions.invoke("get-weather", {
          body: { city },
        });

        if (!error && data) {
          setWeather(data);
        }
      } catch (e) {
        console.error("Weather fetch error:", e);
      } finally {
        setLoading(false);
      }
    };

    fetchWeather();
  }, [city]);

  if (!city || loading) {
    return (
      <div className={cn("animate-pulse bg-muted/50 rounded-xl p-3 h-16", className)}>
        <div className="flex items-center gap-2">
          <Cloud className="w-5 h-5 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">Loading weather...</span>
        </div>
      </div>
    );
  }

  if (!weather) return null;

  return (
    <div
      className={cn(
        "bg-card/50 backdrop-blur-sm border border-border/50 rounded-xl p-4",
        "transition-all duration-300 hover:shadow-md",
        className
      )}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{weather.icon}</span>
          <div>
            <p className="text-sm font-medium text-foreground">{weather.city}</p>
            <p className="text-xs text-muted-foreground">{weather.condition}</p>
          </div>
        </div>
        <div className="text-right">
          <div className="flex items-center gap-1 text-foreground">
            <Thermometer className="w-4 h-4 text-primary" />
            <span className="text-lg font-semibold">{weather.temp}°C</span>
          </div>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Droplets className="w-3 h-3" />
            <span>{weather.humidity}%</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WeatherWidget;
