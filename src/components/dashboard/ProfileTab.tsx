import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export default function ProfileTab({ userId }: { userId: string }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [zimmerName, setZimmerName] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [policy, setPolicy] = useState("");

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();
      if (data) {
        setZimmerName(data.zimmer_name || "");
        setOwnerName(data.owner_name || "");
        setPhone(data.phone || "");
        setEmail(data.email || "");
        setPolicy(data.cancellation_policy || "");
      }
      setLoading(false);
    })();
  }, [userId]);

  const save = async () => {
    setSaving(true);
    const { error } = await supabase.from("profiles").upsert({
      id: userId,
      zimmer_name: zimmerName.trim(),
      owner_name: ownerName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      cancellation_policy: policy.trim(),
    });
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("נשמר בהצלחה");
  };

  if (loading) return <div>טוען...</div>;

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold mb-2">פרטי הצימר</h2>
      <div className="grid md:grid-cols-2 gap-4">
        <div><Label>שם הצימר</Label><Input value={zimmerName} onChange={(e) => setZimmerName(e.target.value)} maxLength={100} /></div>
        <div><Label>שם בעל הצימר</Label><Input value={ownerName} onChange={(e) => setOwnerName(e.target.value)} maxLength={100} /></div>
        <div><Label>טלפון</Label><Input value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={20} /></div>
        <div><Label>מייל לקבלת הזמנות</Label><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={255} /></div>
      </div>
      <div>
        <Label>נוהל ביטולים (יופיע ללקוח)</Label>
        <Textarea value={policy} onChange={(e) => setPolicy(e.target.value)} rows={5} maxLength={2000} />
      </div>
      <Button onClick={save} disabled={saving}>
        {saving && <Loader2 className="w-4 h-4 ml-2 animate-spin" />}
        שמור שינויים
      </Button>
    </div>
  );
}