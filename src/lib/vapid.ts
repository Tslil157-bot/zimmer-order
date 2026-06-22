// Public VAPID key — safe to expose to the browser.
export const VAPID_PUBLIC_KEY =
  "BEEK8W2v23THoU0W45_wAmkjeVTfYNl_zMjJJz-Z_qrUItU3385QaKW-nS4lMUJJBRy34_e7d8eIsrzEKPuGY1U";

export function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(base64);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}