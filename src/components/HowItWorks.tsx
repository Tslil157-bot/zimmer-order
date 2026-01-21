import { Link2, FileSignature, Send, CheckCircle } from "lucide-react";

const steps = [
  {
    icon: Link2,
    number: "01",
    title: "שלחו את הלינק",
    description: "שלחו ללקוח קישור מותאם אישית עם כל הפרטים של אתר הנופש שלכם - תקנון, נוהל ביטולים ושעות כניסה ויציאה.",
  },
  {
    icon: FileSignature,
    number: "02",
    title: "הלקוח חותם",
    description: "הלקוח ממלא את פרטיו האישיים, קורא את התנאים וחותם דיגיטלית על ההזמנה בצורה פשוטה ומהירה.",
  },
  {
    icon: Send,
    number: "03",
    title: "קבלו הודעה",
    description: "ההזמנה החתומה נשלחת אליכם מיד לווצאפ ולמייל. פשוט לחצו 'אשר' והלקוח מקבל אישור הזמנה.",
  },
];

const HowItWorks = () => {
  return (
    <section id="how-it-works" className="py-20 md:py-32 relative">
      {/* Background */}
      <div className="absolute inset-0 bg-muted/30" />
      
      <div className="container mx-auto px-4 relative z-10">
        {/* Section header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            פשוט וקל
          </span>
          <h2 className="text-3xl md:text-5xl font-bold mb-4">
            איך זה עובד?
          </h2>
          <p className="text-lg text-muted-foreground">
            תהליך פשוט בשלושה שלבים שחוסך לכם זמן ומונע אי הבנות
          </p>
        </div>

        {/* Steps */}
        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {steps.map((step, index) => (
            <div
              key={index}
              className="relative group"
            >
              {/* Connector line */}
              {index < steps.length - 1 && (
                <div className="hidden md:block absolute top-16 -left-4 w-8 h-0.5 bg-border" />
              )}
              
              <div className="bg-card rounded-2xl p-6 md:p-8 shadow-soft hover:shadow-medium transition-all duration-300 group-hover:-translate-y-2 h-full">
                {/* Step number */}
                <span className="text-6xl font-bold text-muted/50 absolute top-4 left-4">
                  {step.number}
                </span>
                
                {/* Icon */}
                <div className="relative w-14 h-14 rounded-2xl bg-gradient-primary flex items-center justify-center shadow-soft mb-6">
                  <step.icon className="w-7 h-7 text-primary-foreground" />
                </div>
                
                {/* Content */}
                <h3 className="text-xl font-bold mb-3">{step.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{step.description}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom highlight */}
        <div className="mt-16 text-center">
          <div className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-accent text-accent-foreground">
            <CheckCircle className="w-5 h-5 text-primary" />
            <span className="font-medium">כל התהליך לוקח פחות מדקה!</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
