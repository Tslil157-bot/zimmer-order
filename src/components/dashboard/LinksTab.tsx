import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Copy, Power, Share2, MessageCircle, Mail } from "lucide-react";

interface BookingLink { id: string; token: string; label: string | null; active: boolean; }

export default function LinksTab({ userId }: { userId: string }) {
  const [link, setLink] = useState<BookingLink | null>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    let { data } = await supabase.from("booking_links").select("*").eq("owner_id", userId).order("created_at").limit(1);
    if (!data || data.length === 0) {
      const ins = await supabase.from("booking_links").insert({ owner_id: userId, label: "הטופס שלי" }).select().single();
      if (ins.data) data = [ins.data];
    }
    setLink((data?.[0] as BookingLink) || null);
    setLoading(false);
  };
  useEffect(() => { load(); }, [userId]);

  const PUBLIC_ORIGIN = "https://zimmer-order.lovable.app";
  const origin = typeof window !== "undefined" && window.location.hostname.endsWith("lovable.app") && !window.location.hostname.includes("preview")
    ? window.location.origin
    : PUBLIC_ORIGIN;
  const url = link ? `${origin}/book/${link.token}` : "";

  const copy = () => {
    navigator.clipboard.writeText(url);
    toast.success("הלינק הועתק!");
  };

  const toggle = async () => {
    if (!link) return;
    await supabase.from("booking_links").update({ active: !link.active }).eq("id", link.id);
    load();
  };

  const shareWhatsapp = () => window.open(`https://wa.me/?text=${encodeURIComponent(`היי, אנא מלא את טופס ההזמנה: ${url}`)}`, "_blank");
  const shareEmail = () => window.open(`mailto:?subject=${encodeURIComponent("טופס הזמנת אירוח")}&body=${encodeURIComponent(`היי, אנא מלא את הטופס: ${url}`)}`);
  const shareNative = async () => {
    if (navigator.share) await navigator.share({ title: "טופס הזמנה", url }).catch(() => {});
    else copy();
  };

  if (loading) return <div>טוען...</div>;
  if (!link) return <div className="text-sm text-muted-foreground">לא נמצא טופס.</div>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold mb-1">הטופס שלי</h2>
        <p className="text-sm text-muted-foreground">הלינק הקבוע שלך. שלח אותו לכל לקוח שירצה להזמין - הוא ימלא את הטופס ויחתום.</p>
      </div>

      <div className="p-4 border rounded-xl bg-gradient-to-br from-primary/5 to-accent/5 space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="text-sm font-semibold">סטטוס: {link.active ? <span className="text-green-600">פעיל</span> : <span className="text-muted-foreground">כבוי</span>}</div>
          <Button variant="ghost" size="sm" onClick={toggle}>
            <Power className={`w-4 h-4 ml-1 ${link.active ? "text-green-600" : "text-muted-foreground"}`} />
            {link.active ? "כבה" : "הפעל"}
          </Button>
        </div>
        <div className="text-xs break-all bg-background border rounded-lg p-2" dir="ltr">{url}</div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={copy}><Copy className="w-4 h-4 ml-1" />העתק לינק</Button>
          <Button size="sm" variant="outline" onClick={shareWhatsapp}><MessageCircle className="w-4 h-4 ml-1" />שתף בוואטסאפ</Button>
          <Button size="sm" variant="outline" onClick={shareEmail}><Mail className="w-4 h-4 ml-1" />שלח במייל</Button>
          <Button size="sm" variant="outline" onClick={shareNative}><Share2 className="w-4 h-4 ml-1" />שתף</Button>
        </div>
      </div>
    </div>
  );
}