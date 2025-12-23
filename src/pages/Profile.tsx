import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Helmet } from "react-helmet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  User, 
  Bell, 
  Shield, 
  Palette, 
  MapPin, 
  Save, 
  Loader2,
  Camera,
  Train,
  Plane,
  Bus,
  Car
} from "lucide-react";
import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";

const transportPreferences = [
  { id: "train", label: "Train", icon: Train },
  { id: "flight", label: "Flight", icon: Plane },
  { id: "bus", label: "Bus", icon: Bus },
  { id: "taxi", label: "Taxi/Cab", icon: Car },
];

const Profile = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [profileData, setProfileData] = useState({
    fullName: "",
    email: "",
    phone: "",
    avatarUrl: "",
  });

  const [preferences, setPreferences] = useState({
    preferredModes: ["train", "bus"],
    priceAlerts: true,
    emailNotifications: true,
    pushNotifications: false,
    weeklyDigest: true,
    darkMode: true,
    compactView: false,
  });

  useEffect(() => {
    if (!user) {
      navigate("/auth");
      return;
    }

    const fetchProfile = async () => {
      setIsLoading(true);
      try {
        const { data, error } = await supabase
          .from("profiles")
          .select("*")
          .eq("user_id", user.id)
          .single();

        if (data) {
          setProfileData({
            fullName: data.full_name || "",
            email: user.email || "",
            phone: "",
            avatarUrl: data.avatar_url || "",
          });
        } else {
          setProfileData((prev) => ({
            ...prev,
            email: user.email || "",
          }));
        }
      } catch (error) {
        console.error("Error fetching profile:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [user, navigate]);

  const handleSaveProfile = async () => {
    if (!user) return;
    setIsSaving(true);

    try {
      const { error } = await supabase
        .from("profiles")
        .upsert({
          user_id: user.id,
          full_name: profileData.fullName,
          avatar_url: profileData.avatarUrl,
          updated_at: new Date().toISOString(),
        });

      if (error) throw error;

      toast({
        title: "Profile updated",
        description: "Your changes have been saved successfully.",
      });
    } catch (error) {
      console.error("Error saving profile:", error);
      toast({
        title: "Error",
        description: "Failed to save profile. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const toggleTransportPreference = (mode: string) => {
    setPreferences((prev) => ({
      ...prev,
      preferredModes: prev.preferredModes.includes(mode)
        ? prev.preferredModes.filter((m) => m !== mode)
        : [...prev.preferredModes, mode],
    }));
  };

  if (!user) {
    return null;
  }

  return (
    <>
      <Helmet>
        <title>Profile Settings - RouteMate</title>
        <meta name="description" content="Manage your RouteMate profile and preferences" />
      </Helmet>

      <div className="min-h-screen bg-background">
        <Header />

        <main className="pt-24 pb-16">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              {/* Header */}
              <div className="mb-8">
                <h1 className="text-3xl font-bold text-foreground mb-2">Profile Settings</h1>
                <p className="text-muted-foreground">
                  Manage your account settings and travel preferences
                </p>
              </div>

              {isLoading ? (
                <div className="flex items-center justify-center py-20">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
              ) : (
                <Tabs defaultValue="profile" className="space-y-6">
                  <TabsList className="grid w-full grid-cols-4 bg-muted/50">
                    <TabsTrigger value="profile" className="gap-2">
                      <User className="w-4 h-4" />
                      <span className="hidden sm:inline">Profile</span>
                    </TabsTrigger>
                    <TabsTrigger value="preferences" className="gap-2">
                      <MapPin className="w-4 h-4" />
                      <span className="hidden sm:inline">Travel</span>
                    </TabsTrigger>
                    <TabsTrigger value="notifications" className="gap-2">
                      <Bell className="w-4 h-4" />
                      <span className="hidden sm:inline">Alerts</span>
                    </TabsTrigger>
                    <TabsTrigger value="appearance" className="gap-2">
                      <Palette className="w-4 h-4" />
                      <span className="hidden sm:inline">Display</span>
                    </TabsTrigger>
                  </TabsList>

                  {/* Profile Tab */}
                  <TabsContent value="profile">
                    <div className="bg-card rounded-2xl border border-border p-6 space-y-6">
                      <h2 className="text-xl font-semibold text-foreground">Personal Information</h2>
                      
                      {/* Avatar */}
                      <div className="flex items-center gap-6">
                        <div className="relative">
                          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center text-primary-foreground text-2xl font-bold">
                            {profileData.fullName?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase() || "U"}
                          </div>
                          <button className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 transition-colors">
                            <Camera className="w-4 h-4" />
                          </button>
                        </div>
                        <div>
                          <h3 className="font-medium text-foreground">{profileData.fullName || "Add your name"}</h3>
                          <p className="text-sm text-muted-foreground">{user.email}</p>
                        </div>
                      </div>

                      {/* Form Fields */}
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="fullName">Full Name</Label>
                          <Input
                            id="fullName"
                            value={profileData.fullName}
                            onChange={(e) => setProfileData({ ...profileData, fullName: e.target.value })}
                            placeholder="Your full name"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="email">Email</Label>
                          <Input
                            id="email"
                            value={profileData.email}
                            disabled
                            className="bg-muted"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="phone">Phone Number</Label>
                          <Input
                            id="phone"
                            value={profileData.phone}
                            onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                            placeholder="+91 98765 43210"
                          />
                        </div>
                      </div>

                      <Button onClick={handleSaveProfile} disabled={isSaving} className="gap-2">
                        {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        Save Changes
                      </Button>
                    </div>
                  </TabsContent>

                  {/* Travel Preferences Tab */}
                  <TabsContent value="preferences">
                    <div className="bg-card rounded-2xl border border-border p-6 space-y-6">
                      <h2 className="text-xl font-semibold text-foreground">Travel Preferences</h2>
                      
                      <div className="space-y-4">
                        <Label>Preferred Transport Modes</Label>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                          {transportPreferences.map((mode) => {
                            const isSelected = preferences.preferredModes.includes(mode.id);
                            return (
                              <button
                                key={mode.id}
                                onClick={() => toggleTransportPreference(mode.id)}
                                className={`p-4 rounded-xl border-2 transition-all duration-300 flex flex-col items-center gap-2 ${
                                  isSelected
                                    ? "border-primary bg-primary/10"
                                    : "border-border hover:border-primary/50"
                                }`}
                              >
                                <mode.icon className={`w-6 h-6 ${isSelected ? "text-primary" : "text-muted-foreground"}`} />
                                <span className={`text-sm font-medium ${isSelected ? "text-primary" : "text-muted-foreground"}`}>
                                  {mode.label}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="space-y-4">
                        <Label>Default Settings</Label>
                        <div className="space-y-3">
                          <div className="flex items-center justify-between p-4 rounded-xl bg-muted/30">
                            <div>
                              <p className="font-medium text-foreground">Price Alerts</p>
                              <p className="text-sm text-muted-foreground">Get notified when prices drop</p>
                            </div>
                            <Switch
                              checked={preferences.priceAlerts}
                              onCheckedChange={(checked) => setPreferences({ ...preferences, priceAlerts: checked })}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </TabsContent>

                  {/* Notifications Tab */}
                  <TabsContent value="notifications">
                    <div className="bg-card rounded-2xl border border-border p-6 space-y-6">
                      <h2 className="text-xl font-semibold text-foreground">Notification Settings</h2>
                      
                      <div className="space-y-3">
                        {[
                          { key: "emailNotifications", label: "Email Notifications", desc: "Receive updates via email" },
                          { key: "pushNotifications", label: "Push Notifications", desc: "Browser push notifications" },
                          { key: "weeklyDigest", label: "Weekly Digest", desc: "Summary of travel deals" },
                        ].map((item) => (
                          <div key={item.key} className="flex items-center justify-between p-4 rounded-xl bg-muted/30">
                            <div>
                              <p className="font-medium text-foreground">{item.label}</p>
                              <p className="text-sm text-muted-foreground">{item.desc}</p>
                            </div>
                            <Switch
                              checked={preferences[item.key as keyof typeof preferences] as boolean}
                              onCheckedChange={(checked) => setPreferences({ ...preferences, [item.key]: checked })}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  </TabsContent>

                  {/* Appearance Tab */}
                  <TabsContent value="appearance">
                    <div className="bg-card rounded-2xl border border-border p-6 space-y-6">
                      <h2 className="text-xl font-semibold text-foreground">Display Settings</h2>
                      
                      <div className="space-y-3">
                        <div className="flex items-center justify-between p-4 rounded-xl bg-muted/30">
                          <div>
                            <p className="font-medium text-foreground">Dark Mode</p>
                            <p className="text-sm text-muted-foreground">Use dark theme</p>
                          </div>
                          <Switch
                            checked={preferences.darkMode}
                            onCheckedChange={(checked) => setPreferences({ ...preferences, darkMode: checked })}
                          />
                        </div>
                        <div className="flex items-center justify-between p-4 rounded-xl bg-muted/30">
                          <div>
                            <p className="font-medium text-foreground">Compact View</p>
                            <p className="text-sm text-muted-foreground">Show more content in less space</p>
                          </div>
                          <Switch
                            checked={preferences.compactView}
                            onCheckedChange={(checked) => setPreferences({ ...preferences, compactView: checked })}
                          />
                        </div>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              )}
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default Profile;
