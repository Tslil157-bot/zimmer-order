import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Smartphone } from "lucide-react";
import { toast } from "sonner";

interface BIPEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export default function InstallAppButton({ className = "" }: { className?: string }) {
  const [deferred, setDeferred] = useState<BIPEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [showIOSHelp, setShowIOSHelp] = useState(false);
  const [showAndroidHelp, setShowAndroidHelp] = useState(false);
  const [inPreview, setInPreview] = useState(false);

  useEffect(() => {
    const ua = navigator.userAgent;
    const iOS = /iPad|iPhone|iPod/.test(ua) && !(window as any).MSStream;
    setIsIOS(iOS);

    const isStandalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as any).standalone === true;
    if (isStandalone) setInstalled(true);

    // Detect Lovable preview / iframe — install never works there
    const host = window.location.hostname;
    const inIframe = window.self !== window.top;
    const isPreview =
      inIframe ||
      host.startsWith("id-preview--") ||
      host.startsWith("preview--") ||
      host.endsWith(".lovableproject.com") ||
      host.endsWith(".lovableproject-dev.com");
    setInPreview(isPreview);

    // Register SW only in production (not preview/dev) — required for Chrome install prompt
    if (!isPreview && "serviceWorker" in navigator && window.location.protocol === "https:") {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BIPEvent);
    };
    const onInstalled = () => { setInstalled(true); setDeferred(null); toast.success("האפליקציה הותקנה!"); };

    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (installed) return null;

  const handleClick = async () => {
    if (inPreview) {
      toast.info("התקנה אפשרית רק באתר המפורסם — פתח את zimmer-glow-up.lovable.app בדפדפן");
      return;
    }
    if (deferred) {
      await deferred.prompt();
      const { outcome } = await deferred.userChoice;
      if (outcome === "accepted") toast.success("מתקין...");
      setDeferred(null);
      return;
    }
    if (isIOS) {
      setShowIOSHelp(true);
      return;
    }
    setShowAndroidHelp(true);
  };

  return (
    <>
      <Button variant="default" size="sm" onClick={handleClick} className={className}>
        <Smartphone className="w-4 h-4 ml-1" />
        התקן אפליקציה
      </Button>

      {showIOSHelp && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-4" onClick={() => setShowIOSHelp(false)}>
          <div dir="rtl" className="bg-card rounded-xl p-6 max-w-sm w-full shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-bold text-lg mb-3">התקנה ב-iPhone</h3>
            <ol className="space-y-2 text-sm list-decimal pr-5">
              <li>פתח את הדף בדפדפן <strong>Safari</strong></li>
              <li>הקש על כפתור השיתוף <span className="inline-block">⬆️</span> בתחתית המסך</li>
              <li>גלול ובחר <strong>"הוסף למסך הבית"</strong></li>
              <li>הקש <strong>"הוסף"</strong> בפינה</li>
            </ol>
            <Button className="w-full mt-4" onClick={() => setShowIOSHelp(false)}>הבנתי</Button>
          </div>
        </div>
      )}

      {showAndroidHelp && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-4" onClick={() => setShowAndroidHelp(false)}>
          <div dir="rtl" className="bg-card rounded-xl p-6 max-w-sm w-full shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-bold text-lg mb-3">התקנה ב-Android / מחשב</h3>
            <ol className="space-y-2 text-sm list-decimal pr-5">
              <li>הקש על תפריט הדפדפן (שלוש נקודות בפינה)</li>
              <li>בחר <strong>"התקן אפליקציה"</strong> או <strong>"הוסף למסך הבית"</strong></li>
              <li>אשר את ההתקנה</li>
            </ol>
            <p className="text-xs text-muted-foreground mt-3">אם האפשרות לא מופיעה — רענן את הדף וגלוש מספר שניות, או נסה דפדפן Chrome.</p>
            <Button className="w-full mt-4" onClick={() => setShowAndroidHelp(false)}>הבנתי</Button>
          </div>
        </div>
      )}
    </>
  );
}