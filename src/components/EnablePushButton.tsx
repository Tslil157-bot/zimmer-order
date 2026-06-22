import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Bell, BellOff } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { VAPID_PUBLIC_KEY, urlBase64ToUint8Array } from "@/lib/vapid";

type State = "loading" | "unsupported" | "denied" | "enabled" | "disabled";

export default function EnablePushButton({ userId }: { userId: string }) {
  const [state, setState] = useState<State>("loading");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      if (typeof window === "undefined") return;
      const supported =
        "serviceWorker" in navigator &&
        "PushManager" in window &&
        "Notification" in window;
      if (!supported) return setState("unsupported");
      if (Notification.permission === "denied") return setState("denied");
      try {
        const reg = await navigator.serviceWorker.getRegistration("/push-sw.js");
        const sub = await reg?.pushManager.getSubscription();
        setState(sub ? "enabled" : "disabled");
      } catch {
        setState("disabled");
      }
    })();
  }, []);

  const enable = async () => {
    setBusy(true);
    try {
      const perm = await Notification.requestPermission();
      if (perm !== "granted") {
        setState(perm === "denied" ? "denied" : "disabled");
        toast.error("ההרשאה לא ניתנה");
        return;
      }
      const reg = await navigator.serviceWorker.register("/push-sw.js", { scope: "/" });
      await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY).buffer as ArrayBuffer,
      });
      const json: any = sub.toJSON();
      const { error } = await supabase.from("push_subscriptions").upsert(
        {
          user_id: userId,
          endpoint: json.endpoint,
          p256dh: json.keys.p256dh,
          auth: json.keys.auth,
          user_agent: navigator.userAgent,
        },
        { onConflict: "endpoint" },
      );
      if (error) throw error;
      setState("enabled");
      toast.success("התזכורות הופעלו! תקבל התראה יום לפני כל הגעה");
    } catch (e: any) {
      toast.error(e?.message || "שגיאה בהפעלת ההתראות");
    } finally {
      setBusy(false);
    }
  };

  const disable = async () => {
    setBusy(true);
    try {
      const reg = await navigator.serviceWorker.getRegistration("/push-sw.js");
      const sub = await reg?.pushManager.getSubscription();
      if (sub) {
        await supabase.from("push_subscriptions").delete().eq("endpoint", sub.endpoint);
        await sub.unsubscribe();
      }
      setState("disabled");
      toast.success("התזכורות כובו");
    } catch (e: any) {
      toast.error(e?.message || "שגיאה בכיבוי ההתראות");
    } finally {
      setBusy(false);
    }
  };

  if (state === "loading") return null;
  if (state === "unsupported")
    return (
      <div className="text-xs text-muted-foreground p-2 rounded bg-muted/40 border">
        תזכורות פוש לא נתמכות בדפדפן הזה. ב-iPhone יש להוסיף קודם את האפליקציה למסך הבית ולפתוח אותה משם.
      </div>
    );
  if (state === "denied")
    return (
      <div className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded p-2">
        חסמת התראות לאתר. כדי להפעיל תזכורות, אפשר התראות בהגדרות הדפדפן ונסה שוב.
      </div>
    );

  return state === "enabled" ? (
    <Button variant="outline" size="sm" onClick={disable} disabled={busy}>
      <BellOff className="w-4 h-4 ml-1" /> כבה תזכורות פוש
    </Button>
  ) : (
    <Button variant="default" size="sm" onClick={enable} disabled={busy}>
      <Bell className="w-4 h-4 ml-1" /> הפעל תזכורות יום לפני הגעה
    </Button>
  );
}