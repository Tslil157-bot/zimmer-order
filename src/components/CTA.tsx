import { Button } from "@/components/ui/button";
import { ArrowLeft, Phone, Mail } from "lucide-react";
import { Link } from "react-router-dom";

const CTA = () => {
  return (
    <section id="contact" className="py-20 md:py-32 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute inset-0 bg-gradient-hero opacity-10" />
      <div className="absolute top-0 right-0 w-96 h-96 bg-primary/20 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-secondary/20 rounded-full blur-3xl" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto">
          {/* Main CTA Card */}
          <div className="bg-card rounded-3xl p-8 md:p-12 shadow-strong text-center">
            <h2 className="text-3xl md:text-5xl font-bold mb-4">
              מוכנים להתחיל?
            </h2>
            <p className="text-lg text-muted-foreground max-w-xl mx-auto mb-8">
              הצטרפו למאות בעלי צימרים שכבר משתמשים במערכת ונהנים מתהליך הזמנות חלק ומקצועי
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
              <Button variant="hero" size="xl" asChild>
                <Link to="/auth">
                  הצטרפו עכשיו
                  <ArrowLeft className="w-5 h-5" />
                </Link>
              </Button>
              <Button variant="heroOutline" size="xl" asChild>
                <a href="#how-it-works">קבלו הדגמה</a>
              </Button>
            </div>

            {/* Contact options */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 pt-8 border-t border-border">
              <a href="tel:+972-" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
                <Phone className="w-5 h-5 text-primary" />
                <span>התקשרו אלינו</span>
              </a>
              <a href="mailto:info@zimmerorder.co.il" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
                <Mail className="w-5 h-5 text-primary" />
                <span>שלחו מייל</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTA;
