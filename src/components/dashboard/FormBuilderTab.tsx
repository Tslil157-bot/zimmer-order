import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Trash2, Plus, Loader2 } from "lucide-react";

interface Field {
  id: string;
  label: string;
  field_type: string;
  required: boolean;
  position: number;
}

export default function FormBuilderTab({ userId }: { userId: string }) {
  const [fields, setFields] = useState<Field[]>([]);
  const [loading, setLoading] = useState(true);
  const [newLabel, setNewLabel] = useState("");
  const [newType, setNewType] = useState("text");
  const [newRequired, setNewRequired] = useState(false);

  const load = async () => {
    const { data } = await supabase.from("form_fields").select("*").eq("owner_id", userId).order("position");
    setFields((data || []) as Field[]);
    setLoading(false);
  };

  useEffect(() => { load(); }, [userId]);

  const addField = async () => {
    if (!newLabel.trim()) return toast.error("הכנס תווית");
    const { error } = await supabase.from("form_fields").insert({
      owner_id: userId,
      label: newLabel.trim(),
      field_type: newType,
      required: newRequired,
      position: fields.length,
    });
    if (error) return toast.error(error.message);
    setNewLabel(""); setNewRequired(false); setNewType("text");
    load();
  };

  const removeField = async (id: string) => {
    const { error } = await supabase.from("form_fields").delete().eq("id", id);
    if (error) return toast.error(error.message);
    load();
  };

  if (loading) return <div>טוען...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold mb-1">שדות מותאמים אישית</h2>
        <p className="text-sm text-muted-foreground">הוסף שדות נוספים שהלקוח ימלא (מעבר לפרטים הסטנדרטיים)</p>
      </div>

      <div className="space-y-2">
        {fields.length === 0 && <p className="text-sm text-muted-foreground">עדיין לא הוספת שדות מותאמים.</p>}
        {fields.map((f) => (
          <div key={f.id} className="flex items-center justify-between gap-3 p-3 border rounded-lg bg-muted/30">
            <div className="flex-1">
              <div className="font-medium">{f.label}</div>
              <div className="text-xs text-muted-foreground">
                {f.field_type === "text" && "טקסט קצר"}
                {f.field_type === "textarea" && "טקסט ארוך"}
                {f.field_type === "number" && "מספר"}
                {f.field_type === "checkbox" && "תיבת סימון"}
                {f.required && " · חובה"}
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={() => removeField(f.id)}>
              <Trash2 className="w-4 h-4 text-destructive" />
            </Button>
          </div>
        ))}
      </div>

      <div className="border-t pt-4 space-y-3">
        <h3 className="font-semibold">הוספת שדה חדש</h3>
        <div className="grid md:grid-cols-2 gap-3">
          <div><Label>תווית השדה</Label><Input value={newLabel} onChange={(e) => setNewLabel(e.target.value)} placeholder="לדוגמה: מספר רכב" maxLength={80} /></div>
          <div>
            <Label>סוג השדה</Label>
            <Select value={newType} onValueChange={setNewType}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="text">טקסט קצר</SelectItem>
                <SelectItem value="textarea">טקסט ארוך</SelectItem>
                <SelectItem value="number">מספר</SelectItem>
                <SelectItem value="checkbox">תיבת סימון</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Switch checked={newRequired} onCheckedChange={setNewRequired} id="req" />
          <Label htmlFor="req">שדה חובה</Label>
        </div>
        <Button onClick={addField}>
          <Plus className="w-4 h-4 ml-1" /> הוסף שדה
        </Button>
      </div>
    </div>
  );
}