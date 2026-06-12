import { 
  Shield, 
  Zap, 
  MessageCircle, 
  Clock, 
  FileText, 
  Users,
  Smartphone,
  Database
} from "lucide-react";

const features = [
  {
    icon: Shield,
    title: "חתימה דיגיטלית מאובטחת",
    description: "הסכמים חתומים דיגיטלית שמגנים עליכם מבחינה משפטית ומונעים אי הבנות.",
  },
  {
    icon: MessageCircle,
    title: "שליחה לווצאפ ומייל",
    description: "ההזמנות נשלחות ישירות לווצאפ ולמייל שלכם לקבלה מיידית.",
  },
  {
    icon: Zap,
    title: "מהיר ופשוט",
    description: "תהליך הזמנה מהיר שלוקח שניות. בלי טפסים מסורבלים או שיחות טלפון.",
  },
  {
    icon: FileText,
    title: "תקנון מותאם אישית",
    description: "הגדירו את התקנון, נוהל ביטולים ושעות כניסה ויציאה לפי הצרכים שלכם.",
  },
  {
    icon: Database,
    title: "שמירה במערכת",
    description: "כל ההזמנות נשמרות באזור האישי שלכם לגישה נוחה בכל עת.",
  },
  {
    icon: Clock,
    title: "זמין 24/7",
    description: "גם כשאתם עסוקים או לא ליד היומן, הלקוחות יכולים לבצע הזמנה.",
  },
  {
    icon: Users,
    title: "חוויית לקוח מעולה",
    description: "ממשק נוח וידידותי שמותאם גם למכשירים ניידים.",
  },
  {
    icon: Smartphone,
    title: "ללא התקנה",
    description: "מערכת מבוססת ענן שלא דורשת הורדה או התקנה.",
  },
];

const Features = () => {
  return (
    <section id="features" className="py-20 md:py-32">
      <div className="container mx-auto px-4">
        {/* Section header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="inline-block px-4 py-1.5 rounded-full bg-secondary/10 text-secondary text-sm font-medium mb-4">
            למה zimmerorder?
          </span>
          <h2 className="text-3xl md:text-5xl font-bold mb-4">
            כל מה שצריך לניהול הזמנות מקצועי
          </h2>
          <p className="text-lg text-muted-foreground">
            מערכת שלמה שחוסכת לכם זמן, כסף ועוגמת נפש
          </p>
        </div>

        {/* Features grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
          {features.map((feature, index) => (
            <div
              key={index}
              className="group p-6 rounded-2xl bg-card border border-border hover:border-primary/30 hover:shadow-medium transition-all duration-300"
            >
              {/* Icon */}
              <div className="w-12 h-12 rounded-xl bg-gradient-primary/10 flex items-center justify-center mb-4 group-hover:bg-gradient-primary group-hover:shadow-soft transition-all duration-300">
                <feature.icon className="w-6 h-6 text-primary group-hover:text-primary-foreground transition-colors duration-300" />
              </div>
              
              {/* Content */}
              <h3 className="text-lg font-bold mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
