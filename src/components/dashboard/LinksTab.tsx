import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Copy, Plus, Power, Trash2 } from "lucide-react";

interface Link { id: string; token: string; label: string | null; active: boolean; expires_at: string | null; created_at: string; }

export default function LinksTab({ userId }: { userId: string }) {
  const [links, setLinks] = useState<Link[]>([]);
  const [newLabel, setNewLabel] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const { data } = await supabase.from("booking_links").select("*").eq("owner_id", userId).order("created_at", { ascending: false });
    setLinks((data || []) as Link[]);
    setLoading(false);
  };
  useEffect(() => { load(); }, [userId]);

  const create = async () => {
    const { error } = await supabase.from("booking_links").insert({ owner_id: userId, label: newLabel.trim() || null });
    if (error) return toast.error(error.message);
    setNewLabel("");
    load();
  };

  const copy = (token: string) => {
    const url = `${window.location.origin}/book/${token}`;
    navigator.clipboard.writeText(url);
    toast.success("הלינק הועתק!");
  };

  const toggle = async (id: string, active: boolean) => {
    await supabase.from("booking_links").update({ active: !active }).eq("id", id);
    load();
  };

  const remove = async (id: string) => {
    await supabase.from("booking_links").delete().eq("id", id);
    load();
  };

  if (loading) return <div>טוען...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold mb-1">לינקים להזמנה</h2>
        <p className="text-sm text-muted-foreground">צור לינק ייחודי ושלח ללקוח. הוא ימלא את הטופס ויחתום.</p>
      </div>

      <div className="flex gap-2 items-end">
        <div className="flex-1">
          <Label>תווית (אופציונלי)</Label>
          <Input value={newLabel} onChange={(e) => setNewLabel(e.target.value)} placeholder="לדוגמה: דצמבר 2026 / משפ׳ כהן" maxLength={100} />
        </div>
        <Button onClick={create}><Plus className="w-4 h-4 ml-1" /> צור לינק</Button>
      </div>

      <div className="space-y-2">
        {links.length === 0 && <p className="text-sm text-muted-foreground">עדיין לא יצרת לינקים.</p>}
        {links.map((l) => {
          const url = `${window.location.origin}/book/${l.token}`;
          return (
            <div key={l.id} className="p-3 border rounded-lg bg-muted/30 space-y-2">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="font-medium">{l.label || "ללא תווית"}</div>
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="sm" onClick={() => copy(l.token)}><Copy className="w-4 h-4 ml-1" />העתק</Button>
                  <Button variant="ghost" size="sm" onClick={() => toggle(l.id, l.active)}>
                    <Power className={`w-4 h-4 ml-1 ${l.active ? "text-green-600" : "text-muted-foreground"}`} />
                    {l.active ? "פעיל" : "כבוי"}
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => remove(l.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                </div>
              </div>
              <div className="text-xs text-muted-foreground break-all" dir="ltr">{url}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}