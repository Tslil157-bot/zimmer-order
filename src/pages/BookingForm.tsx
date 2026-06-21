import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Card } from "@/components/ui/card";
import SignaturePad from "@/components/SignaturePad";
import { toast } from "sonner";
import { Loader2, FileSignature, CheckCircle2, CreditCard, ShieldCheck, Chrome, Copy, X } from "lucide-react";
import { z } from "zod";
import { STANDARD_FIELDS, StandardFieldsConfig, getStdLabel, getStdRequired, isStdHidden } from "@/lib/standardFields";

interface LinkData { id: string; owner_id: string; active: boolean; expires_at: string | null; label: string | null; }
interface Field { id: string; label: string; field_type: string; required: boolean; position: number; field_group?: string; }
interface Profile { zimmer_name: string | null; owner_name: string | null; cancellation_policy: string | null; regulations: string | null; logo_url: string | null; standard_fields_config: StandardFieldsConfig | null; }

// Format validators (only enforced when a value is provided)
const FORMAT: Record<string, { test: (v: string) => boolean; msg: (lbl: string) => string }> = {
  guest_name:      { test: v => v.trim().length >= 2 && v.trim().length <= 100, msg: l => `${l}: לפחות 2 תווים` },
  guest_id_number: { test: v => v.trim().length >= 5 && v.trim().length <= 20,  msg: l => `${l}: לא תקין` },
  guest_phone:     { test: v => v.trim().length >= 8 && v.trim().length <= 20,  msg: l => `${l}: לא תקין` },
  guest_email:     { test: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),    msg: l => `${l}: לא תקין` },
  guest_address:   { test: v => v.trim().length <= 255,                          msg: l => `${l}: ארוך מדי` },
  cc_full_number:  { test: v => /^\d{13,19}$/.test(v),                            msg: l => `${l}: 13-19 ספרות` },
  cc_expiry:       { test: v => /^(0[1-9]|1[0-2])\/\d{2}$/.test(v),               msg: l => `${l}: פורמט MM/YY` },
  cc_cvv:          { test: v => /^\d{3,4}$/.test(v),                              msg: l => `${l}: 3-4 ספרות` },
  cc_holder_name:  { test: v => v.trim().length <= 100,                           msg: l => `${l}: ארוך מדי` },
};

export default function BookingForm() {
  const { token } = useParams();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [linkData, setLinkData] = useState<LinkData | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [fields, setFields] = useState<Field[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [showChromeBanner, setShowChromeBanner] = useState(false);

  useEffect(() => {
    const ua = navigator.userAgent;
    const isChrome = /Chrome\//.test(ua) && !/Edg\//.test(ua) && !/OPR\//.test(ua) && !/SamsungBrowser/.test(ua) && !/FxiOS|CriOS/.test(ua);
    const isChromeIOS = /CriOS\//.test(ua);
    if (!isChrome && !isChromeIOS) setShowChromeBanner(true);
  }, []);

  const openInChrome = () => {
    const url = window.location.href;
    const isAndroid = /Android/.test(navigator.userAgent);
    if (isAndroid) {
      const intentUrl = `intent://${window.location.host}${window.location.pathname}${window.location.search}#Intent;scheme=https;package=com.android.chrome;end`;
      window.location.href = intentUrl;
    } else {
      navigator.clipboard.writeText(url).then(() => toast.success("הקישור הועתק — הדבק אותו ב-Chrome")).catch(() => toast.error("לא ניתן להעתיק אוטומטית"));
    }
  };

  // form state
  const [form, setForm] = useState({
    guest_name: "", guest_id_number: "", guest_phone: "", guest_email: "", guest_address: "",
    num_guests: 2, checkin_date: "", checkout_date: "",
    cc_full_number: "", cc_expiry: "", cc_cvv: "", cc_holder_name: "",
  });
  const [customData, setCustomData] = useState<Record<string, any>>({});
  const [policyAccepted, setPolicyAccepted] = useState(false);
  const [regulationsAccepted, setRegulationsAccepted] = useState(false);
  const [signature, setSignature] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { data: link } = await supabase.from("booking_links").select("*").eq("token", token).maybeSingle();
      if (!link) { setError("הלינק לא קיים"); setLoading(false); return; }
      if (!link.active) { setError("הלינק הזה כבר אינו פעיל"); setLoading(false); return; }
      if (link.expires_at && new Date(link.expires_at) < new Date()) { setError("הלינק פג תוקף"); setLoading(false); return; }
      setLinkData(link);

      const [{ data: prof }, { data: fs }] = await Promise.all([
        supabase.rpc("get_public_profile", { _owner_id: link.owner_id }),
        supabase.from("form_fields").select("*").eq("owner_id", link.owner_id).order("position"),
      ]);
      const p = (Array.isArray(prof) ? prof[0] : prof) as Profile | null;
      setProfile(p);
      if (p?.logo_url) {
        const { data: signed } = await supabase.storage.from("zimmer-logos").createSignedUrl(p.logo_url, 3600);
        if (signed?.signedUrl) setLogoUrl(signed.signedUrl);
      }
      setFields((fs || []) as Field[]);
      setLoading(false);
    })();
  }, [token]);

  const numNights = (() => {
    if (!form.checkin_date || !form.checkout_date) return 0;
    const ms = new Date(form.checkout_date).getTime() - new Date(form.checkin_date).getTime();
    return Math.max(0, Math.round(ms / 86400000));
  })();

  const stdLabel = (key: string) => {
    const def = STANDARD_FIELDS.find(s => s.key === key)!;
    const cfg = profile?.standard_fields_config || {};
    const lbl = getStdLabel(cfg, def);
    return getStdRequired(cfg, def) ? `${lbl} *` : lbl;
  };

  const submit = async () => {
    const cfg = profile?.standard_fields_config || {};
    const labelOf = (key: string) => {
      const def = STANDARD_FIELDS.find(s => s.key === key)!;
      return getStdLabel(cfg, def);
    };
    const reqOf = (key: string) => {
      const def = STANDARD_FIELDS.find(s => s.key === key)!;
      return getStdRequired(cfg, def);
    };
    for (const def of STANDARD_FIELDS) {
      if (isStdHidden(cfg, def)) continue;
      const raw = (form as any)[def.key];
      const valStr = raw === undefined || raw === null ? "" : String(raw);
      const hasValue = def.key === "num_guests" ? Number(valStr) > 0 : valStr.trim().length > 0;
      const lbl = labelOf(def.key);
      if (reqOf(def.key) && !hasValue) return toast.error(`חובה למלא: ${lbl}`);
      if (hasValue && FORMAT[def.key] && !FORMAT[def.key].test(valStr)) return toast.error(FORMAT[def.key].msg(lbl));
    }
    if (profile?.cancellation_policy && !policyAccepted) return toast.error("יש לאשר את נוהל הביטולים");
    if (profile?.regulations && !regulationsAccepted) return toast.error("יש לאשר את תקנון הצימר");
    if (!signature) return toast.error("יש לחתום בתחתית הטופס");
    for (const f of fields) {
      if (f.required && !customData[f.label]) return toast.error(`חובה למלא: ${f.label}`);
    }
    if (!linkData) return;

    setSubmitting(true);
    try {
      const { error: insErr } = await supabase.from("bookings").insert({
        owner_id: linkData.owner_id,
        link_id: linkData.id,
        guest_name: form.guest_name.trim() || null,
        guest_id_number: form.guest_id_number.trim() || null,
        guest_phone: form.guest_phone.trim() || null,
        guest_email: form.guest_email.trim() || null,
        guest_address: form.guest_address.trim() || null,
        checkin_date: form.checkin_date || null,
        checkout_date: form.checkout_date || null,
        num_guests: Number(form.num_guests) || null,
        custom_data: customData,
        cc_last4: form.cc_full_number ? form.cc_full_number.slice(-4) : null,
        cc_full_number: form.cc_full_number || null,
        cc_expiry: form.cc_expiry || null,
        cc_cvv: form.cc_cvv || null,
        cc_holder_name: form.cc_holder_name?.trim() || null,
        cc_scan_path: null,
        signature_data_url: signature,
        policy_accepted: true,
        cancellation_policy_snapshot: profile?.cancellation_policy || null,
      } as any);
      if (insErr) throw insErr;

      // Fire-and-forget notification email
      supabase.functions.invoke("notify-booking", { body: { ownerId: linkData.owner_id } }).catch(() => {});
      setDone(true);
    } catch (e: any) {
      toast.error(e.message || "שגיאה בשליחת הטופס");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">טוען...</div>;

  const cfg = profile?.standard_fields_config || {};
  const showStd = (key: string) => {
    const def = STANDARD_FIELDS.find(s => s.key === key);
    return def ? !isStdHidden(cfg, def) : true;
  };
  const customIn = (g: string) => fields.filter(f => (f.field_group || "extra") === g);
  const renderCustom = (f: Field) => (
    <Field2 key={f.id} label={`${f.label}${f.required ? " *" : ""}`} className={f.field_type === "textarea" ? "md:col-span-2" : ""}>
      {f.field_type === "textarea" ? (
        <Textarea value={customData[f.label] || ""} onChange={(e) => setCustomData({ ...customData, [f.label]: e.target.value })} />
      ) : f.field_type === "checkbox" ? (
        <div className="flex items-center gap-2 mt-1">
          <Checkbox checked={!!customData[f.label]} onCheckedChange={(c) => setCustomData({ ...customData, [f.label]: !!c })} />
          <span className="text-sm">אני מאשר</span>
        </div>
      ) : (
        <Input type={f.field_type === "number" ? "number" : "text"} value={customData[f.label] || ""} onChange={(e) => setCustomData({ ...customData, [f.label]: e.target.value })} />
      )}
    </Field2>
  );
  const personalCustom = customIn("personal");
  const stayCustom = customIn("stay");
  const creditCustom = customIn("credit");
  const extraCustom = customIn("extra");
  const hasPersonal = ["guest_name","guest_id_number","guest_phone","guest_email","guest_address"].some(showStd) || personalCustom.length > 0;
  const hasStay = ["checkin_date","checkout_date","num_guests"].some(showStd) || stayCustom.length > 0;
  const hasCredit = ["cc_full_number","cc_expiry","cc_cvv","cc_holder_name"].some(showStd) || creditCustom.length > 0;


  if (error) return (
    <div dir="rtl" className="min-h-screen flex items-center justify-center p-4">
      <Card className="p-8 text-center max-w-md">
        <h1 className="text-xl font-bold mb-2">לא ניתן לטעון את הטופס</h1>
        <p className="text-muted-foreground">{error}</p>
      </Card>
    </div>
  );

  if (done) return (
    <div dir="rtl" className="min-h-screen bg-gradient-to-br from-primary/10 to-accent/10 py-8 px-4">
      <div className="max-w-2xl mx-auto space-y-4">
        <Card className="p-8 text-center">
          <CheckCircle2 className="w-16 h-16 mx-auto text-green-600 mb-3" />
          <h1 className="text-2xl font-bold mb-2">הטופס נשלח בהצלחה!</h1>
          <p className="text-muted-foreground">בעל הצימר קיבל את הפרטים החתומים. נתראה בקרוב!</p>
        </Card>

        <Card className="p-6">
          <h2 className="font-semibold text-lg mb-4">עותק מהתקנון שנחתם</h2>
          {profile?.zimmer_name && (
            <p className="font-medium mb-4">{profile.zimmer_name}</p>
          )}

          {profile?.cancellation_policy && (
            <div className="mb-4">
              <h3 className="text-sm font-semibold text-muted-foreground mb-1">נוהל ביטולים</h3>
              <div className="bg-muted/40 rounded-lg p-3 text-sm whitespace-pre-wrap">{profile.cancellation_policy}</div>
            </div>
          )}

          {profile?.regulations && (
            <div className="mb-4">
              <h3 className="text-sm font-semibold text-muted-foreground mb-1">תקנון הצימר</h3>
              <div className="bg-muted/40 rounded-lg p-3 text-sm whitespace-pre-wrap max-h-64 overflow-y-auto">{profile.regulations}</div>
            </div>
          )}

          {signature && (
            <div className="mt-4">
              <h3 className="text-sm font-semibold text-muted-foreground mb-1">חתימתך</h3>
              <img src={signature} alt="חתימה דיגיטלית" className="border rounded bg-white max-w-xs" />
            </div>
          )}
        </Card>
      </div>
    </div>
  );

  return (
    <div dir="rtl" className="min-h-screen bg-background py-6 px-4">
      <div className="max-w-2xl mx-auto">
        <Link to="/" className="flex items-center justify-center gap-2 mb-4">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
            <FileSignature className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="font-bold">zimmerorder</span>
        </Link>

        {showChromeBanner && (
          <Card className="p-4 mb-4 border-amber-300 bg-amber-50">
            <div className="flex items-start gap-3">
              <Chrome className="w-5 h-5 text-amber-600 mt-0.5 shrink-0" />
              <div className="flex-1">
                <p className="text-sm font-medium text-amber-800">לחוויה הטובה ביותר, מומלץ לפתוח את הטופס ב-Chrome</p>
                <p className="text-xs text-amber-700 mt-1">בדפדפן Chrome החתימה הדיגיטלית והאבטחה עובדות בצורה מיטבית.</p>
              </div>
              <Button variant="outline" size="sm" onClick={openInChrome} className="shrink-0 text-amber-700 border-amber-300 hover:bg-amber-100">
                <Copy className="w-3.5 h-3.5 ml-1" />
                פתח ב-Chrome
              </Button>
              <button onClick={() => setShowChromeBanner(false)} className="shrink-0 text-amber-600 hover:text-amber-800">
                <X className="w-4 h-4" />
              </button>
            </div>
          </Card>
        )}

        <Card className="p-6 mb-4 text-center bg-gradient-to-br from-primary/5 to-accent/5">
          {logoUrl && <img src={logoUrl} alt="לוגו הצימר" className="w-20 h-20 object-contain mx-auto mb-3 rounded-lg bg-white p-1 border" />}
          <h1 className="text-2xl md:text-3xl font-bold mb-1">{profile?.zimmer_name || "טופס הזמנת אירוח"}</h1>
          <p className="text-muted-foreground">מלא את הפרטים, חתום ושלח. זה ייקח דקה.</p>
        </Card>

        <Card className="p-6 space-y-5">
          {hasPersonal && (
            <Section title="פרטים אישיים">
              <Grid>
                {showStd("guest_name") && <Field2 label={stdLabel("guest_name")}><Input value={form.guest_name} onChange={(e) => setForm({ ...form, guest_name: e.target.value })} /></Field2>}
                {showStd("guest_id_number") && <Field2 label={stdLabel("guest_id_number")}><Input value={form.guest_id_number} onChange={(e) => setForm({ ...form, guest_id_number: e.target.value })} /></Field2>}
                {showStd("guest_phone") && <Field2 label={stdLabel("guest_phone")}><Input type="tel" value={form.guest_phone} onChange={(e) => setForm({ ...form, guest_phone: e.target.value })} /></Field2>}
                {showStd("guest_email") && <Field2 label={stdLabel("guest_email")}><Input type="email" value={form.guest_email} onChange={(e) => setForm({ ...form, guest_email: e.target.value })} /></Field2>}
                {showStd("guest_address") && <Field2 label={stdLabel("guest_address")} className="md:col-span-2"><Input value={form.guest_address} onChange={(e) => setForm({ ...form, guest_address: e.target.value })} /></Field2>}
                {personalCustom.map(renderCustom)}
              </Grid>
            </Section>
          )}

          {hasStay && (
            <Section title="פרטי השהייה">
              <Grid>
                {showStd("checkin_date") && <Field2 label={stdLabel("checkin_date")}><Input type="date" value={form.checkin_date} onChange={(e) => setForm({ ...form, checkin_date: e.target.value })} /></Field2>}
                {showStd("checkout_date") && <Field2 label={stdLabel("checkout_date")}><Input type="date" value={form.checkout_date} onChange={(e) => setForm({ ...form, checkout_date: e.target.value })} /></Field2>}
                {showStd("num_guests") && <Field2 label={stdLabel("num_guests")}><Input type="number" min={1} max={50} value={form.num_guests} onChange={(e) => setForm({ ...form, num_guests: Number(e.target.value) })} /></Field2>}
                {showStd("checkin_date") && showStd("checkout_date") && (
                  <Field2 label="מספר לילות">
                    <Input
                      type="text"
                      value={numNights > 0 ? `${numNights} לילות` : ""}
                      readOnly
                      placeholder="יחושב לפי תאריכים"
                      className="bg-muted/40"
                    />
                  </Field2>
                )}
                {stayCustom.map(renderCustom)}
              </Grid>
            </Section>
          )}

          {hasCredit && (
            <Section title="פרטי כרטיס אשראי (לבטחון בלבד)">
              <p className="text-xs text-muted-foreground mb-3 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 mt-0.5 shrink-0 text-primary" />
                <span>הפרטים נשמרים <strong>לבטחון בלבד</strong> ונמחקים אוטומטית מהמערכת בסיום השהייה.</span>
              </p>
              <Grid>
                {showStd("cc_full_number") && (
                  <Field2 label={stdLabel("cc_full_number")} className="md:col-span-2">
                    <Input
                      inputMode="numeric"
                      autoComplete="cc-number"
                      value={form.cc_full_number}
                      onChange={(e) => setForm({ ...form, cc_full_number: e.target.value.replace(/\D/g, "").slice(0, 19) })}
                      placeholder="1234 5678 9012 3456"
                    />
                  </Field2>
                )}
                {showStd("cc_expiry") && (
                  <Field2 label={stdLabel("cc_expiry")}>
                    <Input
                      inputMode="numeric"
                      autoComplete="cc-exp"
                      value={form.cc_expiry}
                      onChange={(e) => {
                        let v = e.target.value.replace(/\D/g, "").slice(0, 4);
                        if (v.length >= 3) v = v.slice(0, 2) + "/" + v.slice(2);
                        setForm({ ...form, cc_expiry: v });
                      }}
                      placeholder="12/27"
                      maxLength={5}
                    />
                  </Field2>
                )}
                {showStd("cc_cvv") && (
                  <Field2 label={stdLabel("cc_cvv")}>
                    <Input
                      inputMode="numeric"
                      autoComplete="cc-csc"
                      value={form.cc_cvv}
                      onChange={(e) => setForm({ ...form, cc_cvv: e.target.value.replace(/\D/g, "").slice(0, 4) })}
                      placeholder="123"
                      maxLength={4}
                    />
                  </Field2>
                )}
                {showStd("cc_holder_name") && (
                  <Field2 label={stdLabel("cc_holder_name")} className="md:col-span-2">
                    <Input value={form.cc_holder_name} onChange={(e) => setForm({ ...form, cc_holder_name: e.target.value })} />
                  </Field2>
                )}
                {creditCustom.map(renderCustom)}
              </Grid>
            </Section>
          )}

          {extraCustom.length > 0 && (
            <Section title="פרטים נוספים">
              <Grid>{extraCustom.map(renderCustom)}</Grid>
            </Section>
          )}

          {profile?.cancellation_policy && (
            <Section title="נוהל ביטולים">
              <div className="bg-muted/40 rounded-lg p-3 text-sm whitespace-pre-wrap mb-2">{profile.cancellation_policy}</div>
              <label className="flex items-center gap-2 cursor-pointer">
                <Checkbox checked={policyAccepted} onCheckedChange={(c) => setPolicyAccepted(!!c)} />
                <span className="text-sm">קראתי ואני מאשר את נוהל הביטולים *</span>
              </label>
            </Section>
          )}

          {profile?.regulations && (
            <Section title="תקנון הצימר">
              <div className="bg-muted/40 rounded-lg p-3 text-sm whitespace-pre-wrap mb-2 max-h-60 overflow-y-auto">{profile.regulations}</div>
              <label className="flex items-center gap-2 cursor-pointer">
                <Checkbox checked={regulationsAccepted} onCheckedChange={(c) => setRegulationsAccepted(!!c)} />
                <span className="text-sm">קראתי ואני מאשר את תקנון הצימר *</span>
              </label>
            </Section>
          )}

          <Section title="חתימה דיגיטלית">
            <p className="text-sm text-muted-foreground mb-3">חתום עם העכבר או האצבע. החתימה תישלח לבעל הצימר.</p>
            <SignaturePad onSignatureComplete={setSignature} width={320} height={160} />
            {signature && <p className="text-sm text-green-600 mt-2">✓ החתימה אושרה</p>}
          </Section>

          <Button onClick={submit} disabled={submitting} className="w-full" size="lg">
            {submitting && <Loader2 className="w-4 h-4 ml-2 animate-spin" />}
            שלח טופס חתום
          </Button>
        </Card>
      </div>
    </div>
  );
}

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div>
    <h2 className="font-semibold mb-3 text-lg">{title}</h2>
    {children}
  </div>
);
const Grid = ({ children }: { children: React.ReactNode }) => <div className="grid md:grid-cols-2 gap-3">{children}</div>;
const Field2 = ({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) => (
  <div className={className}><Label className="mb-1 block">{label}</Label>{children}</div>
);