import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Sparkles } from "lucide-react";

const Hero = () => {
  return (
    <section className="relative min-h-screen flex items-center pt-20 overflow-hidden">
      {/* Background decorations */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 right-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-20 left-10 w-96 h-96 bg-secondary/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '-3s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-radial from-primary/5 to-transparent rounded-full" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent text-accent-foreground mb-8 animate-fade-up">
            <Sparkles className="w-4 h-4" />
            <span className="text-sm font-medium">מערכת ההזמנות המובילה לצימרים</span>
          </div>

          {/* Main heading */}
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold leading-tight mb-6 animate-fade-up" style={{ animationDelay: '0.1s' }}>
            הזמנות וחתימה דיגיטלית
            <span className="block text-gradient mt-2">בקלות ובמהירות</span>
          </h1>

          {/* Subheading */}
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8 animate-fade-up" style={{ animationDelay: '0.2s' }}>
            פלטפורמה חכמה לניהול הזמנות עם חתימה דיגיטלית מאובטחת. 
            חסכו זמן, הימנעו מאי הבנות והפכו את תהליך ההזמנה לפשוט ויעיל.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12 animate-fade-up" style={{ animationDelay: '0.3s' }}>
            <Button variant="hero" size="xl" asChild>
              <Link to="/auth">
                התחילו עכשיו בחינם
                <ArrowLeft className="w-5 h-5" />
              </Link>
            </Button>
            <Button variant="heroOutline" size="xl" asChild>
              <a href="#how-it-works">צפו בהדגמה</a>
            </Button>
          </div>

          {/* Trust badges */}
          <div className="flex flex-wrap items-center justify-center gap-6 text-muted-foreground animate-fade-up" style={{ animationDelay: '0.4s' }}>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-primary" />
              <span>חתימה דיגיטלית מאובטחת</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-primary" />
              <span>שליחה לווצאפ ומייל</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-primary" />
              <span>ללא התקנה</span>
            </div>
          </div>
        </div>

        {/* Hero visual */}
        <div className="mt-16 max-w-5xl mx-auto animate-fade-up" style={{ animationDelay: '0.5s' }}>
          <div className="relative">
            {/* Glow effect */}
            <div className="absolute inset-0 bg-gradient-primary opacity-20 blur-3xl rounded-3xl" />
            
            {/* Main card */}
            <div className="relative glass rounded-2xl md:rounded-3xl p-4 md:p-8 shadow-strong">
              <div className="bg-card rounded-xl md:rounded-2xl overflow-hidden shadow-medium">
                {/* Mock dashboard header */}
                <div className="bg-muted/50 px-4 md:px-6 py-3 md:py-4 flex items-center justify-between border-b border-border">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-destructive" />
                    <div className="w-3 h-3 rounded-full bg-secondary" />
                    <div className="w-3 h-3 rounded-full bg-primary" />
                  </div>
                  <div className="text-sm text-muted-foreground">לוח הבקרה</div>
                </div>
                
                {/* Mock dashboard content */}
                <div className="p-4 md:p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold">הזמנות אחרונות</h3>
                    <span className="text-sm text-primary">צפה בהכל</span>
                  </div>
                  
                  {/* Mock bookings */}
                  {[
                    { name: "יוסי כהן", date: "15-17 פברואר", status: "אושר", statusColor: "bg-primary" },
                    { name: "רונית לוי", date: "20-22 פברואר", status: "ממתין לחתימה", statusColor: "bg-secondary" },
                    { name: "דוד ישראלי", date: "25-28 פברואר", status: "חדש", statusColor: "bg-muted-foreground" },
                  ].map((booking, index) => (
                    <div key={index} className="flex items-center justify-between p-3 md:p-4 bg-muted/30 rounded-xl">
                      <div className="flex items-center gap-3 md:gap-4">
                        <div className="w-10 h-10 rounded-full bg-gradient-primary flex items-center justify-center text-primary-foreground font-bold">
                          {booking.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-medium">{booking.name}</p>
                          <p className="text-sm text-muted-foreground">{booking.date}</p>
                        </div>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium text-primary-foreground ${booking.statusColor}`}>
                        {booking.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
