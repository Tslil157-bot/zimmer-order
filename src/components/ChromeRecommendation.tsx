import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Chrome, X } from "lucide-react";
import { toast } from "sonner";

export default function ChromeRecommendation() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const ua = navigator.userAgent;
    const android = /Android/i.test(ua);
    if (!android) return;

    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as any).standalone === true;
    if (isStandalone) return;

    const dismissed = localStorage.getItem("chrome-recommendation-dismissed");
    if (dismissed) return;

    const isChrome = /Chrome/i.test(ua) && !/Edg/i.test(ua) && !/SamsungBrowser/i.test(ua);
    const isWebView = /FB_IAB|FBAN|Instagram|Line|wv\)/i.test(ua);

    if (!isChrome || isWebView) {
      setVisible(true);
    }
  }, []);

  const openInChrome = () => {
    const currentUrl = window.location.href;
    const withoutProtocol = currentUrl.replace(/^https?:\/\//, "");
    window.location.href = `intent://${withoutProtocol}#Intent;scheme=https;package=com.android.chrome;end`;
  };

  const dismiss = () => {
    localStorage.setItem("chrome-recommendation-dismissed", "true");
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      dir="rtl"
      className="mb-6 rounded-xl border border-secondary/20 bg-secondary/10 p-4 animate-fade-up"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 shrink-0 rounded-full bg-secondary/20 p-2">
            <Chrome className="h-5 w-5 text-secondary-foreground" />
          </div>
          <div>
            <p className="font-semibold text-secondary-foreground">
              מומלץ לפתוח את הדשבורד ב-Chrome
            </p>
            <p className="text-sm text-muted-foreground">
              בדפדפני ברירת המחדל של אנדרואיד (כמו Samsung Internet) ייתכן שחלק מהתכונות לא יעבדו כראוי.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 sm:shrink-0">
          <Button size="sm" onClick={openInChrome}>
            <Chrome className="ml-1 h-4 w-4" />
            פתח ב-Chrome
          </Button>
          <Button variant="ghost" size="icon" onClick={dismiss} aria-label="סגור">
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
