import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { FileSignature, LogOut } from "lucide-react";
import { toast } from "sonner";
import ProfileTab from "@/components/dashboard/ProfileTab";
import FormBuilderTab from "@/components/dashboard/FormBuilderTab";
import LinksTab from "@/components/dashboard/LinksTab";
import BookingsTab from "@/components/dashboard/BookingsTab";
import InstallAppButton from "@/components/InstallAppButton";
import ChromeRecommendation from "@/components/ChromeRecommendation";

export default function Dashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      if (!session) navigate("/auth", { replace: true });
      else setUser(session.user);
    });
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) navigate("/auth", { replace: true });
      else { setUser(data.session.user); setLoading(false); }
    });
    return () => sub.subscription.unsubscribe();
  }, [navigate]);

  const signOut = async () => {
    await supabase.auth.signOut();
    toast.success("התנתקת בהצלחה");
    navigate("/auth");
  };

  if (loading || !user) return <div className="min-h-screen flex items-center justify-center">טוען...</div>;

  return (
    <div dir="rtl" className="min-h-screen bg-background">
      <header className="border-b bg-card/50 backdrop-blur sticky top-0 z-10">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <FileSignature className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-bold">zimmerorder</span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground hidden sm:inline">{user.email}</span>
            <InstallAppButton />
            <Button variant="ghost" size="sm" onClick={signOut}>
              <LogOut className="w-4 h-4 ml-1" /> התנתק
            </Button>
          </div>
        </div>
      </header>
      <main className="container mx-auto px-4 py-6 max-w-5xl">
        <h1 className="text-2xl md:text-3xl font-bold mb-6">הדשבורד שלי</h1>
        <ChromeRecommendation />
        <Tabs defaultValue="links" className="w-full">
          <TabsList className="grid grid-cols-4 w-full mb-6">
            <TabsTrigger value="links">הטופס שלי</TabsTrigger>
            <TabsTrigger value="bookings">הזמנות</TabsTrigger>
            <TabsTrigger value="form">עורך טופס</TabsTrigger>
            <TabsTrigger value="profile">פרופיל</TabsTrigger>
          </TabsList>
          <TabsContent value="links"><Card className="p-4 md:p-6"><LinksTab userId={user.id} /></Card></TabsContent>
          <TabsContent value="bookings"><Card className="p-4 md:p-6"><BookingsTab userId={user.id} /></Card></TabsContent>
          <TabsContent value="form"><Card className="p-4 md:p-6"><FormBuilderTab userId={user.id} /></Card></TabsContent>
          <TabsContent value="profile"><Card className="p-4 md:p-6"><ProfileTab userId={user.id} /></Card></TabsContent>
        </Tabs>
      </main>
    </div>
  );
}