export const EDIT_PASSWORD = "AGP-CUARENTA-2026";

export const EDIT_SESSION_KEY = "agp-cuarenta-edit-session";

export const EDIT_PASSWORD_SESSION_KEY = "agp-cuarenta-edit-password";

export function expectedEditPassword(): string {
  const fromEnv = process.env.EDIT_PASSWORD;
  return fromEnv && fromEnv.length > 0 ? fromEnv : EDIT_PASSWORD;
}

export function isValidEditPassword(value: string): boolean {
  return value.trim() === expectedEditPassword();
}

export function passwordFromHeaders(headers: Headers): string | null {
  const header = headers.get("x-edit-password");
  if (header) return header;
  const authorization = headers.get("authorization");
  if (!authorization) return null;
  const match = /^Bearer\s+(.+)$/i.exec(authorization.trim());
  return match?.[1] ?? null;
}

export function isAuthorizedEditRequest(headers: Headers): boolean {
  const password = passwordFromHeaders(headers);
  return password !== null && isValidEditPassword(password);
}
