import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Eye, Trash2, CreditCard } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

interface Booking {
  id: string; guest_name: string; guest_id_number: string; guest_phone: string; guest_email: string;
  guest_address: string | null; checkin_date: string; checkout_date: string; num_guests: number;
  custom_data: any; cc_last4: string; cc_holder_name: string | null; cc_scan_path: string | null;
  signature_data_url: string; cancellation_policy_snapshot: string | null; created_at: string;
  status: "waiting" | "signed" | "confirmed" | "cancelled";
}

const STATUS: Record<Booking["status"], { label: string; cls: string }> = {
  waiting: { label: "ממתין לחתימה", cls: "bg-amber-100 text-amber-800 border-amber-300" },
  signed: { label: "נחתם", cls: "bg-blue-100 text-blue-800 border-blue-300" },
  confirmed: { label: "אושר", cls: "bg-green-100 text-green-800 border-green-300" },
  cancelled: { label: "בוטל", cls: "bg-red-100 text-red-800 border-red-300" },
};

export default function BookingsTab({ userId }: { userId: string }) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState<Booking | null>(null);
  const [scanUrl, setScanUrl] = useState<string | null>(null);

  const load = async () => {
    const { data } = await supabase.from("bookings").select("*").eq("owner_id", userId).order("created_at", { ascending: false });
    setBookings((data || []) as Booking[]);
    setLoading(false);
  };
  useEffect(() => { load(); }, [userId]);

  const view = async (b: Booking) => {
    setOpen(b);
    setScanUrl(null);
    if (b.cc_scan_path) {
      const { data } = await supabase.storage.from("credit-card-scans").createSignedUrl(b.cc_scan_path, 600);
      if (data?.signedUrl) setScanUrl(data.signedUrl);
    }
  };

  const remove = async (id: string) => {
    if (!confirm("למחוק הזמנה?")) return;
    const { error } = await supabase.from("bookings").delete().eq("id", id);
    if (error) return toast.error(error.message);
    load();
  };

  const setStatus = async (id: string, status: Booking["status"]) => {
    const { error } = await supabase.from("bookings").update({ status } as any).eq("id", id);
    if (error) return toast.error(error.message);
    setBookings((bs) => bs.map((b) => (b.id === id ? { ...b, status } : b)));
    toast.success("הסטטוס עודכן");
  };

  if (loading) return <div>טוען...</div>;

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold mb-1">הזמנות שהתקבלו</h2>
        <p className="text-sm text-muted-foreground">כאן יופיעו כל הטפסים החתומים מהלקוחות</p>
      </div>

      {bookings.length === 0 && <p className="text-sm text-muted-foreground">עדיין לא התקבלו הזמנות.</p>}
      <div className="space-y-2">
        {bookings.map((b) => (
          <div key={b.id} className="p-3 border rounded-lg bg-muted/30 flex items-center justify-between gap-3 flex-wrap">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-semibold">{b.guest_name}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full border ${STATUS[b.status]?.cls || ""}`}>
                  {STATUS[b.status]?.label || b.status}
                </span>
              </div>
              <div className="text-xs text-muted-foreground">
                {format(new Date(b.checkin_date), "dd/MM/yyyy")} → {format(new Date(b.checkout_date), "dd/MM/yyyy")} · {b.num_guests} אורחים
              </div>
              <div className="text-xs text-muted-foreground">{b.guest_phone} · {b.guest_email}</div>
            </div>
            <div className="flex items-center gap-1">
              <select
                className="text-xs border rounded px-2 py-1 bg-background"
                value={b.status}
                onChange={(e) => setStatus(b.id, e.target.value as Booking["status"])}
              >
                {Object.entries(STATUS).map(([k, v]) => (
                  <option key={k} value={k}>{v.label}</option>
                ))}
              </select>
              <Button variant="outline" size="sm" onClick={() => view(b)}><Eye className="w-4 h-4 ml-1" />צפה</Button>
              <Button variant="ghost" size="icon" onClick={() => remove(b.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent dir="rtl" className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>פרטי הזמנה - {open?.guest_name}</DialogTitle></DialogHeader>
          {open && (
            <div className="space-y-4 text-sm">
              <Section title="פרטי האורח">
                <Row label="שם מלא" value={open.guest_name} />
                <Row label="ת.ז" value={open.guest_id_number} />
                <Row label="טלפון" value={open.guest_phone} />
                <Row label="מייל" value={open.guest_email} />
                {open.guest_address && <Row label="כתובת" value={open.guest_address} />}
              </Section>
              <Section title="פרטי השהייה">
                <Row label="כניסה" value={format(new Date(open.checkin_date), "dd/MM/yyyy")} />
                <Row label="יציאה" value={format(new Date(open.checkout_date), "dd/MM/yyyy")} />
                <Row label="מספר אורחים" value={String(open.num_guests)} />
              </Section>
              {open.custom_data && Object.keys(open.custom_data).length > 0 && (
                <Section title="שדות נוספים">
                  {Object.entries(open.custom_data).map(([k, v]) => (
                    <Row key={k} label={k} value={String(v)} />
                  ))}
                </Section>
              )}
              <Section title="פרטי כרטיס אשראי (לבטחון בלבד)">
                <div className="flex items-center gap-2 mb-2 text-muted-foreground">
                  <CreditCard className="w-4 h-4" />
                  <span>•••• •••• •••• {open.cc_last4}</span>
                </div>
                {open.cc_holder_name && <Row label="בעל הכרטיס" value={open.cc_holder_name} />}
                {scanUrl && (
                  <div>
                    <div className="text-xs text-muted-foreground mb-1">סריקת כרטיס:</div>
                    <img src={scanUrl} alt="סריקת כרטיס" className="max-w-full rounded border" />
                  </div>
                )}
              </Section>
              {open.cancellation_policy_snapshot && (
                <Section title="נוהל ביטולים (כפי שהוצג ללקוח)">
                  <p className="whitespace-pre-wrap text-muted-foreground">{open.cancellation_policy_snapshot}</p>
                </Section>
              )}
              <Section title="חתימת האורח">
                <img src={open.signature_data_url} alt="חתימה" className="max-w-xs border rounded bg-white" />
              </Section>
              <p className="text-xs text-muted-foreground">נחתם ב-{format(new Date(open.created_at), "dd/MM/yyyy HH:mm")}</p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="border-t pt-3">
    <h3 className="font-semibold mb-2">{title}</h3>
    <div className="space-y-1">{children}</div>
  </div>
);

const Row = ({ label, value }: { label: string; value: string }) => (
  <div className="flex gap-2"><span className="text-muted-foreground min-w-24">{label}:</span><span>{value}</span></div>
);