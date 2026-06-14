import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Loader2, Upload, X } from "lucide-react";

export default function ProfileTab({ userId }: { userId: string }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [zimmerName, setZimmerName] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [policy, setPolicy] = useState("");
  const [regulations, setRegulations] = useState("");
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();
      if (data) {
        setZimmerName(data.zimmer_name || "");
        setOwnerName(data.owner_name || "");
        setPhone(data.phone || "");
        setEmail(data.email || "");
        setPolicy(data.cancellation_policy || "");
        setRegulations((data as any).regulations || "");
        setLogoUrl((data as any).logo_url || null);
        if ((data as any).logo_url) {
          const { data: signed } = await supabase.storage.from("zimmer-logos").createSignedUrl((data as any).logo_url, 3600);
          if (signed?.signedUrl) setLogoPreview(signed.signedUrl);
        }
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
      regulations: regulations.trim(),
      logo_url: logoUrl,
    } as any);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("נשמר בהצלחה");
  };

  const uploadLogo = async (file: File) => {
    setUploadingLogo(true);
    try {
      const ext = file.name.split(".").pop() || "png";
      const path = `${userId}/logo-${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from("zimmer-logos").upload(path, file, { upsert: true });
      if (error) throw error;
      if (logoUrl) await supabase.storage.from("zimmer-logos").remove([logoUrl]);
      setLogoUrl(path);
      const { data: signed } = await supabase.storage.from("zimmer-logos").createSignedUrl(path, 3600);
      if (signed?.signedUrl) setLogoPreview(signed.signedUrl);
      await supabase.from("profiles").update({ logo_url: path } as any).eq("id", userId);
      toast.success("הלוגו הועלה");
    } catch (e: any) {
      toast.error(e.message || "שגיאה בהעלאה");
    } finally {
      setUploadingLogo(false);
    }
  };

  const removeLogo = async () => {
    if (logoUrl) await supabase.storage.from("zimmer-logos").remove([logoUrl]);
    await supabase.from("profiles").update({ logo_url: null } as any).eq("id", userId);
    setLogoUrl(null); setLogoPreview(null);
  };

  if (loading) return <div>טוען...</div>;

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold mb-2">פרטי הצימר</h2>

      <div>
        <Label>לוגו הצימר</Label>
        <div className="flex items-center gap-3 mt-1">
          {logoPreview ? (
            <div className="relative">
              <img src={logoPreview} alt="לוגו" className="w-20 h-20 object-contain rounded border bg-white" />
              <button type="button" onClick={removeLogo} className="absolute -top-2 -left-2 bg-destructive text-destructive-foreground rounded-full p-1">
                <X className="w-3 h-3" />
              </button>
            </div>
          ) : (
            <div className="w-20 h-20 rounded border border-dashed flex items-center justify-center text-muted-foreground text-xs">אין לוגו</div>
          )}
          <label className="inline-flex items-center gap-2 px-3 py-2 border rounded-lg cursor-pointer hover:bg-muted text-sm">
            <Upload className="w-4 h-4" />
            {uploadingLogo ? "מעלה..." : "העלה לוגו"}
            <input type="file" accept="image/*" className="hidden" disabled={uploadingLogo}
              onChange={(e) => e.target.files?.[0] && uploadLogo(e.target.files[0])} />
          </label>
        </div>
      </div>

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
      <div>
        <Label>תקנון הצימר (יופיע ללקוח)</Label>
        <Textarea value={regulations} onChange={(e) => setRegulations(e.target.value)} rows={6} maxLength={4000} placeholder="כללי שימוש, שעות שקט, חניה, חיות מחמד וכו'" />
      </div>
      <Button onClick={save} disabled={saving}>
        {saving && <Loader2 className="w-4 h-4 ml-2 animate-spin" />}
        שמור שינויים
      </Button>
    </div>
  );
}