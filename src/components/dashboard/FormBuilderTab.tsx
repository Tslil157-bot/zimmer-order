import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Trash2, Plus, Pencil, Check, X } from "lucide-react";
import { STANDARD_FIELDS, GROUP_LABEL, StandardFieldsConfig, getStdLabel, getStdRequired, isStdHidden } from "@/lib/standardFields";

interface Field {
  id: string;
  label: string;
  field_type: string;
  required: boolean;
  position: number;
  field_group: string;
}

const TYPE_LABEL: Record<string, string> = {
  text: "טקסט קצר",
  textarea: "טקסט ארוך",
  number: "מספר",
  checkbox: "תיבת סימון",
};

export default function FormBuilderTab({ userId }: { userId: string }) {
  const [fields, setFields] = useState<Field[]>([]);
  const [loading, setLoading] = useState(true);
  const [newLabel, setNewLabel] = useState("");
  const [newType, setNewType] = useState("text");
  const [newRequired, setNewRequired] = useState(false);
  const [newGroup, setNewGroup] = useState<string>("extra");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editLabel, setEditLabel] = useState("");
  const [editType, setEditType] = useState("text");
  const [editRequired, setEditRequired] = useState(false);
  const [editGroup, setEditGroup] = useState<string>("extra");

  const [stdCfg, setStdCfg] = useState<StandardFieldsConfig>({});
  const [stdEditingKey, setStdEditingKey] = useState<string | null>(null);
  const [stdEditLabel, setStdEditLabel] = useState("");

  const load = async () => {
    const [{ data }, { data: prof }] = await Promise.all([
      supabase.from("form_fields").select("*").eq("owner_id", userId).order("position"),
      supabase.from("profiles").select("standard_fields_config").eq("id", userId).maybeSingle(),
    ]);
    setFields((data || []) as Field[]);
    setStdCfg(((prof as any)?.standard_fields_config || {}) as StandardFieldsConfig);
    setLoading(false);
  };

  const saveStdCfg = async (next: StandardFieldsConfig) => {
    setStdCfg(next);
    const { error } = await supabase.from("profiles").update({ standard_fields_config: next as any }).eq("id", userId);
    if (error) toast.error(error.message);
  };

  const toggleStdRequired = (key: string, def: boolean) => {
    const current = stdCfg[key]?.required ?? def;
    const next: StandardFieldsConfig = { ...stdCfg, [key]: { ...stdCfg[key], required: !current } };
    saveStdCfg(next);
  };

  const hideStdField = (key: string) => {
    if (!confirm("להסתיר את השדה מהטופס? תוכל להחזיר אותו בכל עת.")) return;
    const next: StandardFieldsConfig = { ...stdCfg, [key]: { ...stdCfg[key], hidden: true } };
    saveStdCfg(next);
    toast.success("השדה הוסתר");
  };

  const restoreStdField = (key: string) => {
    const cur = { ...(stdCfg[key] || {}) };
    delete cur.hidden;
    const next = { ...stdCfg, [key]: cur };
    if (Object.keys(next[key]).length === 0) delete next[key];
    saveStdCfg(next);
    toast.success("השדה הוחזר");
  };

  const startStdEdit = (key: string, currentLabel: string) => {
    setStdEditingKey(key);
    setStdEditLabel(currentLabel);
  };
  const saveStdEdit = (key: string, defaultLabel: string) => {
    const lbl = stdEditLabel.trim();
    const next: StandardFieldsConfig = { ...stdCfg, [key]: { ...stdCfg[key], label: lbl && lbl !== defaultLabel ? lbl : undefined } };
    if (!next[key]?.label && next[key]?.required === undefined) delete next[key];
    saveStdCfg(next);
    setStdEditingKey(null);
    toast.success("עודכן");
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
      field_group: newGroup,
    } as any);
    if (error) return toast.error(error.message);
    setNewLabel(""); setNewRequired(false); setNewType("text"); setNewGroup("extra");
    toast.success("השדה נוסף");
    load();
  };

  const removeField = async (id: string) => {
    if (!confirm("למחוק את השדה?")) return;
    const { error } = await supabase.from("form_fields").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("השדה נמחק");
    load();
  };

  const startEdit = (f: Field) => {
    setEditingId(f.id);
    setEditLabel(f.label);
    setEditType(f.field_type);
    setEditRequired(f.required);
    setEditGroup(f.field_group || "extra");
  };

  const cancelEdit = () => setEditingId(null);

  const saveEdit = async (id: string) => {
    if (!editLabel.trim()) return toast.error("הכנס תווית");
    const { error } = await supabase.from("form_fields")
      .update({ label: editLabel.trim(), field_type: editType, required: editRequired, field_group: editGroup } as any)
      .eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("השדה עודכן");
    setEditingId(null);
    load();
  };

  const toggleRequired = async (f: Field) => {
    const { error } = await supabase.from("form_fields")
      .update({ required: !f.required })
      .eq("id", f.id);
    if (error) return toast.error(error.message);
    load();
  };

  if (loading) return <div>טוען...</div>;

  const customByGroup = (g: string) => fields.filter(f => (f.field_group || "extra") === g);
  const hiddenStd = STANDARD_FIELDS.filter(f => isStdHidden(stdCfg, f));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold mb-1">שדות הטופס</h2>
        <p className="text-sm text-muted-foreground">כל השדות שמופיעים בטופס שהלקוח ממלא. ניתן לערוך תווית, להסיר, או להוסיף שדות חדשים בכל קבוצה.</p>
      </div>

      {(["personal","stay","credit","extra"] as const).map((g) => (
        <div key={g} className="space-y-2">
          <h3 className="font-semibold text-sm text-muted-foreground">{GROUP_LABEL[g] || "פרטים נוספים"}</h3>
          {STANDARD_FIELDS.filter(f => f.group === g && !isStdHidden(stdCfg, f)).map((f) => {
            const label = getStdLabel(stdCfg, f);
            const required = getStdRequired(stdCfg, f);
            const isEditing = stdEditingKey === f.key;
            return (
              <div key={f.key} className="p-3 border rounded-lg bg-card">
                {isEditing ? (
                  <div className="flex items-center gap-2">
                    <Input value={stdEditLabel} onChange={(e) => setStdEditLabel(e.target.value)} maxLength={80} />
                    <Button size="sm" onClick={() => saveStdEdit(f.key, f.defaultLabel)}>
                      <Check className="w-4 h-4" />
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setStdEditingKey(null)}>
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="font-medium truncate">{label}</div>
                      <div className="text-xs text-muted-foreground">שדה סטנדרטי · {f.key}</div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <div className="flex items-center gap-2">
                        <Switch checked={required} onCheckedChange={() => toggleStdRequired(f.key, f.defaultRequired)} id={`std-req-${f.key}`} />
                        <Label htmlFor={`std-req-${f.key}`} className="text-xs">חובה</Label>
                      </div>
                      <Button variant="ghost" size="icon" onClick={() => startStdEdit(f.key, label)}>
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => hideStdField(f.key)} title="הסתר שדה">
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {customByGroup(g).map((f) => (
            <div key={f.id} className="p-3 border rounded-lg bg-muted/30">
            {editingId === f.id ? (
              <div className="space-y-3">
                <div className="grid md:grid-cols-3 gap-3">
                  <div>
                    <Label>תווית השדה</Label>
                    <Input value={editLabel} onChange={(e) => setEditLabel(e.target.value)} maxLength={80} />
                  </div>
                  <div>
                    <Label>סוג השדה</Label>
                    <Select value={editType} onValueChange={setEditType}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="text">טקסט קצר</SelectItem>
                        <SelectItem value="textarea">טקסט ארוך</SelectItem>
                        <SelectItem value="number">מספר</SelectItem>
                        <SelectItem value="checkbox">תיבת סימון</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>קבוצה</Label>
                    <Select value={editGroup} onValueChange={setEditGroup}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="personal">פרטים אישיים</SelectItem>
                        <SelectItem value="stay">פרטי השהייה</SelectItem>
                        <SelectItem value="credit">פרטי כרטיס אשראי</SelectItem>
                        <SelectItem value="extra">פרטים נוספים</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Switch checked={editRequired} onCheckedChange={setEditRequired} id={`req-${f.id}`} />
                    <Label htmlFor={`req-${f.id}`}>שדה חובה</Label>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={cancelEdit}>
                      <X className="w-4 h-4 ml-1" /> ביטול
                    </Button>
                    <Button size="sm" onClick={() => saveEdit(f.id)}>
                      <Check className="w-4 h-4 ml-1" /> שמור
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="font-medium truncate">{f.label}</div>
                  <div className="text-xs text-muted-foreground">
                    שדה מותאם · {TYPE_LABEL[f.field_type] || f.field_type}
                    {f.required && " · חובה"}
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <div className="flex items-center gap-2">
                    <Switch checked={f.required} onCheckedChange={() => toggleRequired(f)} id={`req-toggle-${f.id}`} />
                    <Label htmlFor={`req-toggle-${f.id}`} className="text-xs">חובה</Label>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => startEdit(f)}>
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => removeField(f.id)}>
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              </div>
            )}
            </div>
          ))}
        </div>
      ))}

      {hiddenStd.length > 0 && (
        <div className="space-y-2">
          <h3 className="font-semibold text-sm text-muted-foreground">שדות סטנדרטיים שהוסתרו</h3>
          {hiddenStd.map((f) => (
            <div key={f.key} className="p-3 border rounded-lg bg-muted/20 flex items-center justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="font-medium truncate text-muted-foreground">{getStdLabel(stdCfg, f)}</div>
                <div className="text-xs text-muted-foreground">{GROUP_LABEL[f.group]} · מוסתר</div>
              </div>
              <Button size="sm" variant="outline" onClick={() => restoreStdField(f.key)}>
                החזר לטופס
              </Button>
            </div>
          ))}
        </div>
      )}

      <div className="border-t pt-4 space-y-3">
        <h3 className="font-semibold">הוספת שדה חדש</h3>
        <div className="grid md:grid-cols-3 gap-3">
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
          <div>
            <Label>קבוצה</Label>
            <Select value={newGroup} onValueChange={setNewGroup}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="personal">פרטים אישיים</SelectItem>
                <SelectItem value="stay">פרטי השהייה</SelectItem>
                <SelectItem value="credit">פרטי כרטיס אשראי</SelectItem>
                <SelectItem value="extra">פרטים נוספים</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Switch checked={newRequired} onCheckedChange={setNewRequired} id="req-new" />
          <Label htmlFor="req-new">שדה חובה</Label>
        </div>
        <Button onClick={addField}>
          <Plus className="w-4 h-4 ml-1" /> הוסף שדה
        </Button>
      </div>
    </div>
  );
}