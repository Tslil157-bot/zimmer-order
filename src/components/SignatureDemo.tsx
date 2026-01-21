import { useState } from "react";
import { FileSignature, CheckCircle2, User, Mail, Phone, CalendarDays } from "lucide-react";
import SignaturePad from "./SignaturePad";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/hooks/use-toast";

const SignatureDemo = () => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    dates: "",
  });
  const [signature, setSignature] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleNextStep = () => {
    if (step === 1) {
      if (!formData.fullName || !formData.email || !formData.phone) {
        toast({
          title: "שגיאה",
          description: "אנא מלאו את כל השדות",
          variant: "destructive",
        });
        return;
      }
      setStep(2);
    }
  };

  const handleSignatureComplete = (signatureDataUrl: string) => {
    setSignature(signatureDataUrl);
    toast({
      title: "החתימה נשמרה",
      description: "החתימה שלכם נשמרה בהצלחה",
    });
  };

  const handleSubmit = () => {
    if (!signature) {
      toast({
        title: "חסרה חתימה",
        description: "אנא חתמו על הטופס לפני השליחה",
        variant: "destructive",
      });
      return;
    }
    setIsSubmitted(true);
    toast({
      title: "הטופס נשלח בהצלחה!",
      description: "ההזמנה שלכם התקבלה ותישלח אליכם במייל",
    });
  };

  const resetForm = () => {
    setStep(1);
    setFormData({ fullName: "", email: "", phone: "", dates: "" });
    setSignature(null);
    setIsSubmitted(false);
  };

  if (isSubmitted) {
    return (
      <section id="demo" className="py-20 md:py-32 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-10 h-10 text-primary" />
            </div>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">ההזמנה נשלחה בהצלחה!</h2>
            <p className="text-muted-foreground mb-8">
              פרטי ההזמנה והחתימה הדיגיטלית נשמרו במערכת. 
              עותק של ההזמנה נשלח לכתובת האימייל שהזנתם.
            </p>
            
            <div className="glass rounded-2xl p-6 mb-8 text-right">
              <h3 className="font-semibold mb-4">פרטי ההזמנה:</h3>
              <div className="space-y-2 text-sm">
                <p><span className="text-muted-foreground">שם מלא:</span> {formData.fullName}</p>
                <p><span className="text-muted-foreground">אימייל:</span> {formData.email}</p>
                <p><span className="text-muted-foreground">טלפון:</span> {formData.phone}</p>
                {formData.dates && <p><span className="text-muted-foreground">תאריכים:</span> {formData.dates}</p>}
              </div>
              {signature && (
                <div className="mt-4 pt-4 border-t border-border">
                  <p className="text-sm text-muted-foreground mb-2">חתימה דיגיטלית:</p>
                  <img src={signature} alt="חתימה" className="max-h-16 mx-auto" />
                </div>
              )}
            </div>

            <Button onClick={resetForm} variant="outline">
              התחל הזמנה חדשה
            </Button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="demo" className="py-20 md:py-32 bg-muted/30">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent text-accent-foreground mb-6">
            <FileSignature className="w-4 h-4" />
            <span className="text-sm font-medium">נסו בעצמכם</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-bold mb-4">
            חוו את מערכת החתימה
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            מלאו את הפרטים וחתמו דיגיטלית - בדיוק כמו שהלקוחות שלכם יעשו
          </p>
        </div>

        {/* Demo Card */}
        <div className="max-w-2xl mx-auto">
          <div className="glass rounded-2xl md:rounded-3xl p-6 md:p-8 shadow-strong">
            {/* Progress indicator */}
            <div className="flex items-center justify-center gap-4 mb-8">
              <div className={`flex items-center gap-2 ${step >= 1 ? 'text-primary' : 'text-muted-foreground'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${step >= 1 ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                  1
                </div>
                <span className="hidden sm:inline">פרטים</span>
              </div>
              <div className={`h-0.5 w-12 ${step >= 2 ? 'bg-primary' : 'bg-muted'}`} />
              <div className={`flex items-center gap-2 ${step >= 2 ? 'text-primary' : 'text-muted-foreground'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${step >= 2 ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                  2
                </div>
                <span className="hidden sm:inline">חתימה</span>
              </div>
            </div>

            {step === 1 && (
              <div className="space-y-6 animate-fade-up">
                <h3 className="text-xl font-semibold text-center mb-6">מלאו את פרטי ההזמנה</h3>
                
                <div className="space-y-4">
                  <div className="relative">
                    <User className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input
                      name="fullName"
                      placeholder="שם מלא"
                      value={formData.fullName}
                      onChange={handleInputChange}
                      className="pr-10 text-right"
                    />
                  </div>
                  
                  <div className="relative">
                    <Mail className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input
                      name="email"
                      type="email"
                      placeholder="אימייל"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="pr-10 text-right"
                      dir="ltr"
                    />
                  </div>
                  
                  <div className="relative">
                    <Phone className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input
                      name="phone"
                      type="tel"
                      placeholder="טלפון"
                      value={formData.phone}
                      onChange={handleInputChange}
                      className="pr-10 text-right"
                      dir="ltr"
                    />
                  </div>
                  
                  <div className="relative">
                    <CalendarDays className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input
                      name="dates"
                      placeholder="תאריכי שהייה (אופציונלי)"
                      value={formData.dates}
                      onChange={handleInputChange}
                      className="pr-10 text-right"
                    />
                  </div>
                </div>

                <Button onClick={handleNextStep} className="w-full" variant="hero">
                  המשך לחתימה
                </Button>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6 animate-fade-up">
                <h3 className="text-xl font-semibold text-center mb-2">חתמו על ההזמנה</h3>
                <p className="text-sm text-muted-foreground text-center mb-6">
                  ציירו את החתימה שלכם באמצעות העכבר או המגע
                </p>
                
                {/* Terms preview */}
                <div className="bg-muted/50 rounded-xl p-4 text-sm text-right mb-6 max-h-32 overflow-y-auto">
                  <p className="font-medium mb-2">תנאי ההזמנה:</p>
                  <ul className="space-y-1 text-muted-foreground text-xs">
                    <li>• הכניסה לצימר בשעה 15:00, העזיבה בשעה 11:00</li>
                    <li>• יש לשלם מקדמה של 30% להבטחת ההזמנה</li>
                    <li>• ביטול עד 7 ימים לפני ההגעה - החזר מלא</li>
                    <li>• אני מאשר/ת כי קראתי והבנתי את תנאי ההזמנה</li>
                  </ul>
                </div>

                <div className="flex justify-center">
                  <SignaturePad 
                    onSignatureComplete={handleSignatureComplete}
                    width={Math.min(350, window.innerWidth - 80)}
                    height={150}
                  />
                </div>

                <div className="flex gap-3 mt-6">
                  <Button onClick={() => setStep(1)} variant="outline" className="flex-1">
                    חזרה
                  </Button>
                  <Button 
                    onClick={handleSubmit} 
                    variant="hero" 
                    className="flex-1"
                    disabled={!signature}
                  >
                    שלח הזמנה
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default SignatureDemo;
