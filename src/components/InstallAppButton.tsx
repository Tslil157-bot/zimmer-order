import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Smartphone, Chrome } from "lucide-react";
import { toast } from "sonner";

interface BIPEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export default function InstallAppButton({ className = "" }: { className?: string }) {
  const [deferred, setDeferred] = useState<BIPEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isAndroid, setIsAndroid] = useState(false);
  const [isSamsungInternet, setIsSamsungInternet] = useState(false);
  const [showIOSHelp, setShowIOSHelp] = useState(false);
  const [showAndroidHelp, setShowAndroidHelp] = useState(false);
  const [showSamsungWarning, setShowSamsungWarning] = useState(false);
  const [inPreview, setInPreview] = useState(false);

  useEffect(() => {
    const ua = navigator.userAgent;
    const iOS = /iPad|iPhone|iPod/.test(ua) && !(window as any).MSStream;
    setIsIOS(iOS);
    setIsAndroid(/Android/i.test(ua));

    const samsungInternet = /SamsungBrowser\//i.test(ua);
    setIsSamsungInternet(samsungInternet);

    const isStandalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as any).standalone === true;
    if (isStandalone) setInstalled(true);

    const host = window.location.hostname;
    const inIframe = window.self !== window.top;
    const isPreview =
      inIframe ||
      host.startsWith("id-preview--") ||
      host.startsWith("preview--") ||
      host.endsWith(".lovableproject.com") ||
      host.endsWith(".lovableproject-dev.com");
    setInPreview(isPreview);

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BIPEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setDeferred(null);
      toast.success("האפליקציה הותקנה!");
    };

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
      toast.info("התקנה אפשרית רק באתר המפורסם — פתח את האתר בדפדפן רגיל בטלפון");
      return;
    }

    if (isSamsungInternet) {
      setShowSamsungWarning(true);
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

  const openInChrome = () => {
    const currentUrl = window.location.href;
    if (isAndroid) {
      const withoutProtocol = currentUrl.replace(/^https?:\/\//, "");
      window.location.href = `intent://${withoutProtocol}#Intent;scheme=https;package=com.android.chrome;end`;
      return;
    }

    navigator.clipboard?.writeText(currentUrl).then(() => {
      toast.success("הקישור הועתק — פתחו אותו ב-Chrome");
    });
  };

  return (
    <>
      <Button variant="default" size="sm" onClick={handleClick} className={className}>
        <Smartphone className="w-4 h-4 ml-1" />
        התקן אפליקציה
      </Button>

      {showIOSHelp && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto" onClick={() => setShowIOSHelp(false)}>
          <div dir="rtl" className="bg-card rounded-xl p-6 max-w-sm w-full shadow-2xl max-h-[85vh] overflow-y-auto my-auto" onClick={(e) => e.stopPropagation()}>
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
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto" onClick={() => setShowAndroidHelp(false)}>
          <div dir="rtl" className="bg-card rounded-xl p-6 max-w-sm w-full shadow-2xl max-h-[85vh] overflow-y-auto my-auto" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-bold text-lg mb-3">התקנה ב-Android / מחשב</h3>
            <ol className="space-y-2 text-sm list-decimal pr-5">
              <li>פתחו את הדף בדפדפן <strong>Chrome</strong></li>
              <li>הקשו על תפריט הדפדפן (שלוש נקודות בפינה)</li>
              <li>בחרו <strong>"התקן אפליקציה"</strong> או <strong>"הוסף למסך הבית"</strong></li>
              <li>אשרו את ההתקנה</li>
            </ol>
            <p className="text-xs text-muted-foreground mt-3">
              אם מופיעה התרעה על "גרסת Android ישנה" — זו בעיה מוכרת בדפדפן Samsung Internet ב-Android 14 ומעלה. הפתרון: התקינו דרך Chrome.
            </p>
            <div className="grid gap-2 mt-4">
              <Button className="w-full" onClick={openInChrome}>פתח ב-Chrome</Button>
              <Button variant="outline" className="w-full" onClick={() => setShowAndroidHelp(false)}>הבנתי</Button>
            </div>
          </div>
        </div>
      )}

      {showSamsungWarning && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto" onClick={() => setShowSamsungWarning(false)}>
          <div dir="rtl" className="bg-card rounded-xl p-6 max-w-sm w-full shadow-2xl max-h-[85vh] overflow-y-auto my-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-2 mb-3">
              <Chrome className="w-6 h-6 text-blue-500" />
              <h3 className="font-bold text-lg">המלצה: התקינו דרך Chrome</h3>
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              ב-Android 14 ומעלה, דפדפן Samsung Internet יוצר קובץ התקנה עם גרסת Android ישנה — ולכן מופיעה ההתרעה "יכולה לסכן את המכשיר".
            </p>
            <p className="text-sm mb-4">
              כדי להימנע מההתרעה:
            </p>
            <ol className="space-y-2 text-sm list-decimal pr-5 mb-4">
              <li>פתחו את אותו כתובת בדפדפן <strong>Chrome</strong></li>
              <li>לחצו על התקן אפליקציה</li>
              <li>אשרו את ההתקנה</li>
            </ol>
            <div className="grid gap-2">
              <Button className="w-full" onClick={openInChrome}>פתח ב-Chrome</Button>
              <Button variant="outline" className="w-full" onClick={() => setShowSamsungWarning(false)}>הבנתי</Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
