export const EDIT_PASSWORD = "AGP-CUARENTA-2026";

export const EDIT_SESSION_KEY = "agp-cuarenta-edit-session";

export function isValidEditPassword(value: string): boolean {
  return value.trim() === EDIT_PASSWORD;
}
