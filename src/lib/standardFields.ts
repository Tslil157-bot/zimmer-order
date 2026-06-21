export interface StandardFieldDef {
  key: string;
  defaultLabel: string;
  defaultRequired: boolean;
  group: "personal" | "stay" | "credit";
}

export const STANDARD_FIELDS: StandardFieldDef[] = [
  { key: "guest_name",      defaultLabel: "שם מלא",          defaultRequired: true,  group: "personal" },
  { key: "guest_id_number", defaultLabel: "תעודת זהות",      defaultRequired: true,  group: "personal" },
  { key: "guest_phone",     defaultLabel: "טלפון",           defaultRequired: true,  group: "personal" },
  { key: "guest_email",     defaultLabel: "מייל",            defaultRequired: true,  group: "personal" },
  { key: "guest_address",   defaultLabel: "כתובת",           defaultRequired: false, group: "personal" },
  { key: "checkin_date",    defaultLabel: "תאריך כניסה",     defaultRequired: true,  group: "stay" },
  { key: "checkout_date",   defaultLabel: "תאריך יציאה",     defaultRequired: true,  group: "stay" },
  { key: "num_guests",      defaultLabel: "מספר אורחים",     defaultRequired: true,  group: "stay" },
  { key: "cc_full_number",  defaultLabel: "מספר כרטיס",      defaultRequired: true,  group: "credit" },
  { key: "cc_expiry",       defaultLabel: "תוקף (MM/YY)",    defaultRequired: true,  group: "credit" },
  { key: "cc_cvv",          defaultLabel: "CVV",             defaultRequired: true,  group: "credit" },
  { key: "cc_holder_name",  defaultLabel: "שם בעל הכרטיס",   defaultRequired: true,  group: "credit" },
];

export const GROUP_LABEL: Record<string, string> = {
  personal: "פרטים אישיים",
  stay: "פרטי השהייה",
  credit: "פרטי כרטיס אשראי",
  extra: "פרטים נוספים",
};

export type StandardFieldsConfig = Record<string, { label?: string; required?: boolean; hidden?: boolean }>;

export const getStdLabel = (cfg: StandardFieldsConfig | null | undefined, def: StandardFieldDef) =>
  (cfg?.[def.key]?.label?.trim() || def.defaultLabel);

export const getStdRequired = (cfg: StandardFieldsConfig | null | undefined, def: StandardFieldDef) =>
  cfg?.[def.key]?.required ?? def.defaultRequired;

export const isStdHidden = (cfg: StandardFieldsConfig | null | undefined, def: StandardFieldDef) =>
  !!cfg?.[def.key]?.hidden;