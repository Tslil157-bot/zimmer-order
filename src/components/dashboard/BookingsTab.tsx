import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Eye, Trash2, CreditCard } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import EnablePushButton from "@/components/EnablePushButton";
import { Download } from "lucide-react";

interface Booking {
  id: string; guest_name: string; guest_id_number: string; guest_phone: string; guest_email: string;
  guest_address: string | null; checkin_date: string; checkout_date: string; num_guests: number;
  custom_data: any; cc_last4: string; cc_holder_name: string | null; cc_scan_path: string | null;
  signature_data_url: string; cancellation_policy_snapshot: string | null; created_at: string;
  status: "waiting" | "signed" | "confirmed" | "checked_out" | "cancelled";
  cc_full_number: string | null; cc_expiry: string | null; cc_cvv: string | null; cc_cleared_at: string | null;
}

const STATUS: Record<Booking["status"], { label: string; cls: string }> = {
  waiting: { label: "ממתין לחתימה", cls: "bg-amber-100 text-amber-800 border-amber-300" },
  signed: { label: "נחתם", cls: "bg-blue-100 text-blue-800 border-blue-300" },
  confirmed: { label: "אושר", cls: "bg-green-100 text-green-800 border-green-300" },
  checked_out: { label: "האורח עזב", cls: "bg-slate-200 text-slate-700 border-slate-300" },
  cancelled: { label: "בוטל", cls: "bg-red-100 text-red-800 border-red-300" },
};

export default function BookingsTab({ userId }: { userId: string }) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState<Booking | null>(null);
  const [scanUrl, setScanUrl] = useState<string | null>(null);

  const load = async () => {
    const { data } = await supabase.from("bookings").select("*").eq("owner_id", userId).order("checkin_date", { ascending: false });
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

  const downloadPdf = (b: Booking) => {
    const fmt = (d?: string | null) => d ? format(new Date(d), "dd/MM/yyyy") : "";
    const custom = b.custom_data && Object.keys(b.custom_data).length
      ? Object.entries(b.custom_data).map(([k, v]) => `<tr><td>${escapeHtml(k)}</td><td>${escapeHtml(String(v))}</td></tr>`).join("")
      : "";
    const ccBlock = b.cc_cleared_at
      ? `<p>פרטי כרטיס האשראי נמחקו אוטומטית בתאריך ${fmt(b.cc_cleared_at)}. 4 ספרות אחרונות: •••• ${b.cc_last4 || ""}</p>`
      : `<table>
           <tr><td>מספר כרטיס</td><td>${b.cc_full_number ? formatCard(b.cc_full_number) : `•••• •••• •••• ${b.cc_last4 || ""}`}</td></tr>
           ${b.cc_expiry ? `<tr><td>תוקף</td><td>${b.cc_expiry}</td></tr>` : ""}
           ${b.cc_cvv ? `<tr><td>CVV</td><td>${b.cc_cvv}</td></tr>` : ""}
           ${b.cc_holder_name ? `<tr><td>בעל הכרטיס</td><td>${escapeHtml(b.cc_holder_name)}</td></tr>` : ""}
         </table>`;
    const html = `<!doctype html><html dir="rtl" lang="he"><head><meta charset="utf-8"><title>הזמנה - ${escapeHtml(b.guest_name || "")}</title>
      <style>
        @page { size: A4; margin: 18mm; }
        * { box-sizing: border-box; }
        body { font-family: 'Heebo', Arial, sans-serif; color:#0f172a; direction:rtl; }
        h1 { font-size: 22px; margin: 0 0 4px; }
        h2 { font-size: 14px; margin: 18px 0 6px; color:#0d9488; border-bottom:1px solid #e2e8f0; padding-bottom:4px; }
        table { width:100%; border-collapse:collapse; font-size:13px; }
        td { padding:4px 6px; vertical-align:top; }
        td:first-child { color:#64748b; width:140px; }
        .meta { color:#64748b; font-size:12px; }
        .policy { white-space:pre-wrap; font-size:12px; color:#334155; background:#f8fafc; border:1px solid #e2e8f0; padding:8px; border-radius:6px; }
        .sig { border:1px solid #e2e8f0; border-radius:6px; padding:8px; display:inline-block; background:#fff; }
        .sig img { max-width:280px; height:auto; display:block; }
        .footer { margin-top:24px; font-size:11px; color:#94a3b8; text-align:center; }
      </style></head><body>
        <h1>טופס הזמנה חתום</h1>
        <div class="meta">נחתם ב-${fmt(b.created_at)} · סטטוס: ${STATUS[b.status]?.label || b.status}</div>

        <h2>פרטי האורח</h2>
        <table>
          <tr><td>שם מלא</td><td>${escapeHtml(b.guest_name || "")}</td></tr>
          <tr><td>ת.ז</td><td>${escapeHtml(b.guest_id_number || "")}</td></tr>
          <tr><td>טלפון</td><td>${escapeHtml(b.guest_phone || "")}</td></tr>
          <tr><td>מייל</td><td>${escapeHtml(b.guest_email || "")}</td></tr>
          ${b.guest_address ? `<tr><td>כתובת</td><td>${escapeHtml(b.guest_address)}</td></tr>` : ""}
        </table>

        <h2>פרטי השהייה</h2>
        <table>
          <tr><td>תאריך כניסה</td><td>${fmt(b.checkin_date)}</td></tr>
          <tr><td>תאריך יציאה</td><td>${fmt(b.checkout_date)}</td></tr>
          <tr><td>מספר אורחים</td><td>${b.num_guests ?? ""}</td></tr>
        </table>

        ${custom ? `<h2>שדות נוספים</h2><table>${custom}</table>` : ""}

        <h2>פרטי כרטיס אשראי</h2>
        ${ccBlock}

        ${b.cancellation_policy_snapshot ? `<h2>נוהל ביטולים (כפי שהוצג ללקוח)</h2><div class="policy">${escapeHtml(b.cancellation_policy_snapshot)}</div>` : ""}

        <h2>חתימת האורח</h2>
        <div class="sig"><img src="${b.signature_data_url}" alt="חתימה" /></div>

        <div class="footer">הופק מ-zimmerorder</div>
        <script>
          window.addEventListener('load', () => {
            setTimeout(() => { window.focus(); window.print(); }, 300);
          });
        </script>
      </body></html>`;
    const w = window.open("", "_blank");
    if (!w) { toast.error("חסום ע\"י חוסם חלונות קופצים"); return; }
    w.document.open(); w.document.write(html); w.document.close();
  };

  const setStatus = async (id: string, status: Booking["status"]) => {
    if ((status === "checked_out" || status === "cancelled") &&
        !confirm(status === "checked_out"
          ? "סימון האורח כעזב ימחק לצמיתות את פרטי כרטיס האשראי. להמשיך?"
          : "ביטול ההזמנה ימחק לצמיתות את פרטי כרטיס האשראי. להמשיך?")) return;
    const { error } = await supabase.from("bookings").update({ status } as any).eq("id", id);
    if (error) return toast.error(error.message);
    await load();
    toast.success("הסטטוס עודכן");
  };

  if (loading) return <div>טוען...</div>;

  const HE_MONTHS = ["ינואר","פברואר","מרץ","אפריל","מאי","יוני","יולי","אוגוסט","ספטמבר","אוקטובר","נובמבר","דצמבר"];
  const groups: { key: string; label: string; items: Booking[] }[] = [];
  const map = new Map<string, Booking[]>();
  for (const b of bookings) {
    const d = new Date(b.checkin_date);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    if (!map.has(key)) {
      map.set(key, []);
      groups.push({ key, label: `${HE_MONTHS[d.getMonth()]} ${d.getFullYear()}`, items: map.get(key)! });
    }
    map.get(key)!.push(b);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h2 className="text-xl font-bold mb-1">הזמנות שהתקבלו</h2>
          <p className="text-sm text-muted-foreground">מסודרות לפי חודש הכניסה</p>
        </div>
        <EnablePushButton userId={userId} />
      </div>

      {bookings.length === 0 && <p className="text-sm text-muted-foreground">עדיין לא התקבלו הזמנות.</p>}
      <div className="space-y-6">
        {groups.map((g) => (
          <div key={g.key} className="space-y-2">
            <h3 className="text-sm font-bold text-primary sticky top-0 bg-background/80 backdrop-blur py-1 border-b">
              {g.label} <span className="text-muted-foreground font-normal">({g.items.length})</span>
            </h3>
            {g.items.map((b) => (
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
              <Button variant="outline" size="sm" onClick={() => downloadPdf(b)} disabled={!b.signature_data_url}><Download className="w-4 h-4 ml-1" />PDF</Button>
              <Button variant="ghost" size="icon" onClick={() => remove(b.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
            </div>
              </div>
            ))}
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
                {open.cc_cleared_at ? (
                  <div className="text-sm text-muted-foreground p-3 rounded-lg bg-muted/40 border">
                    פרטי הכרטיס נמחקו אוטומטית בתאריך {format(new Date(open.cc_cleared_at), "dd/MM/yyyy HH:mm")} (4 ספרות אחרונות: •••• {open.cc_last4})
                    {open.cc_holder_name && <div className="mt-1">בעל הכרטיס: {open.cc_holder_name}</div>}
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-2 mb-2 text-foreground">
                      <CreditCard className="w-4 h-4" />
                      <span className="font-mono tracking-wider">{open.cc_full_number ? formatCard(open.cc_full_number) : `•••• •••• •••• ${open.cc_last4}`}</span>
                    </div>
                    {open.cc_expiry && <Row label="תוקף" value={open.cc_expiry} />}
                    {open.cc_cvv && <Row label="CVV" value={open.cc_cvv} />}
                    {open.cc_holder_name && <Row label="בעל הכרטיס" value={open.cc_holder_name} />}
                    <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded p-2 mt-2">
                      הפרטים נמחקים אוטומטית בעת סימון "האורח עזב" או "בוטל".
                    </p>
                  </>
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

const formatCard = (n: string) => n.replace(/(\d{4})(?=\d)/g, "$1 ");

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));