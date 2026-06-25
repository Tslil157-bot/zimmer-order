// deno-lint-ignore-file no-explicit-any
import { createClient } from "npm:@supabase/supabase-js@2.45.0";
import webpush from "npm:web-push@3.6.7";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const VAPID_PUBLIC_KEY = Deno.env.get("VAPID_PUBLIC_KEY") ?? "";
const VAPID_PRIVATE_KEY = Deno.env.get("VAPID_PRIVATE_KEY") ?? "";
const VAPID_SUBJECT = Deno.env.get("VAPID_SUBJECT") ?? "mailto:support@zimmerorder.com";

function tomorrowISODate(): string {
  // "Tomorrow" in Israel time (UTC+2/+3). Use Asia/Jerusalem.
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jerusalem",
    year: "numeric", month: "2-digit", day: "2-digit",
  });
  const parts = fmt.formatToParts(new Date(Date.now() + 24 * 60 * 60 * 1000));
  const y = parts.find((p) => p.type === "year")!.value;
  const m = parts.find((p) => p.type === "month")!.value;
  const d = parts.find((p) => p.type === "day")!.value;
  return `${y}-${m}-${d}`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  if (!VAPID_PRIVATE_KEY) {
    return new Response(JSON.stringify({ error: "VAPID_PRIVATE_KEY missing" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  const url = new URL(req.url);
  const testUserId = url.searchParams.get("test_user_id");
  if (testUserId) {
    const { data: profile } = await supabase
      .from("profiles").select("zimmer_name").eq("id", testUserId).maybeSingle();
    const zimmerName = profile?.zimmer_name || "הצימר";
    const { data: subs } = await supabase
      .from("push_subscriptions").select("*").eq("user_id", testUserId);
    const stats = { sent: 0, removed: 0, failed: 0, subs: subs?.length ?? 0 };
    const payload = JSON.stringify({
      title: `תזכורת ניסיון — ${zimmerName}`,
      body: "אם אתה רואה את ההתראה הזו, התזכורות מוגדרות כמו שצריך ✅",
      tag: `test-${Date.now()}`,
      url: "/dashboard",
    });
    for (const s of subs ?? []) {
      try {
        await webpush.sendNotification(
          { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
          payload,
        );
        stats.sent++;
      } catch (err: any) {
        const status = err?.statusCode;
        if (status === 404 || status === 410) {
          await supabase.from("push_subscriptions").delete().eq("endpoint", s.endpoint);
          stats.removed++;
        } else {
          stats.failed++;
          console.error("test push failed", status, err?.body || err?.message);
        }
      }
    }
    return new Response(JSON.stringify({ ok: true, test: true, ...stats }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const target = tomorrowISODate();

  const { data: bookings, error } = await supabase
    .from("bookings")
    .select("id, owner_id, guest_name, checkin_date, status")
    .eq("checkin_date", target)
    .neq("status", "cancelled");

  if (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const stats = { bookings: bookings?.length ?? 0, sent: 0, removed: 0, failed: 0 };

  // Group by owner
  const byOwner = new Map<string, any[]>();
  for (const b of bookings ?? []) {
    if (!byOwner.has(b.owner_id)) byOwner.set(b.owner_id, []);
    byOwner.get(b.owner_id)!.push(b);
  }

  for (const [ownerId, ownerBookings] of byOwner.entries()) {
    const { data: profile } = await supabase
      .from("profiles").select("zimmer_name").eq("id", ownerId).maybeSingle();
    const zimmerName = profile?.zimmer_name || "הצימר";

    const { data: subs } = await supabase
      .from("push_subscriptions").select("*").eq("user_id", ownerId);
    if (!subs || subs.length === 0) continue;

    for (const b of ownerBookings) {
      const payload = JSON.stringify({
        title: `מחר מגיע אורח לצימר ${zimmerName}`,
        body: `${b.guest_name} מגיע/ה מחר`,
        tag: `booking-${b.id}`,
        url: "/dashboard",
      });

      for (const s of subs) {
        try {
          await webpush.sendNotification(
            { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
            payload,
          );
          stats.sent++;
        } catch (err: any) {
          const status = err?.statusCode;
          if (status === 404 || status === 410) {
            await supabase.from("push_subscriptions").delete().eq("endpoint", s.endpoint);
            stats.removed++;
          } else {
            stats.failed++;
            console.error("push failed", status, err?.body || err?.message);
          }
        }
      }
    }
  }

  return new Response(JSON.stringify({ ok: true, target, ...stats }), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});