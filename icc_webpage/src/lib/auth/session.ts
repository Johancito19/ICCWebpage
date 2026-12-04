export const ADMIN_SESSION_COOKIE = "icc_admin_session";

const SESSION_DURATION_SHORT_SEC = 60 * 60 * 8; // 8 horas
const SESSION_DURATION_LONG_SEC = 60 * 60 * 24 * 7; // 7 días

export type RolAdmin = "COORDINADOR" | "EDITOR";

export interface AdminSessionPayload {
  sub: string;
  email: string;
  nombre: string;
  rol: RolAdmin;
  iat: number;
  exp: number;
}

const DEV_FALLBACK_SECRET =
  "icc-unicah-dev-only-session-secret-replace-with-env-auth-secret-32b";

function getAuthSecret(): string {
  const secret = process.env.AUTH_SECRET || process.env.SESSION_SECRET;

  if (secret && secret.length >= 32) {
    return secret;
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "AUTH_SECRET debe estar definida en producción con al menos 32 caracteres."
    );
  }

  return DEV_FALLBACK_SECRET;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlToBytes(input: string): Uint8Array | null {
  try {
    const padded = input
      .replace(/-/g, "+")
      .replace(/_/g, "/")
      .padEnd(Math.ceil(input.length / 4) * 4, "=");
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

async function importHmacKey(): Promise<CryptoKey> {
  const secretBytes = new TextEncoder().encode(getAuthSecret());
  return crypto.subtle.importKey(
    "raw",
    secretBytes,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

export function getSessionMaxAge(mantenerSesion: boolean): number {
  return mantenerSesion ? SESSION_DURATION_LONG_SEC : SESSION_DURATION_SHORT_SEC;
}

export async function createSessionToken(
  user: Pick<AdminSessionPayload, "sub" | "email" | "nombre" | "rol">,
  mantenerSesion: boolean
): Promise<{ token: string; maxAge: number }> {
  const now = Math.floor(Date.now() / 1000);
  const maxAge = getSessionMaxAge(mantenerSesion);
  const payload: AdminSessionPayload = {
    ...user,
    iat: now,
    exp: now + maxAge,
  };

  const payloadEncoded = bytesToBase64Url(
    new TextEncoder().encode(JSON.stringify(payload))
  );

  const key = await importHmacKey();
  const signatureBuffer = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(payloadEncoded)
  );
  const signatureEncoded = bytesToBase64Url(new Uint8Array(signatureBuffer));

  return {
    token: `${payloadEncoded}.${signatureEncoded}`,
    maxAge,
  };
}

export async function verifySessionToken(
  token: string | undefined | null
): Promise<AdminSessionPayload | null> {
  if (!token || typeof token !== "string") return null;

  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [payloadEncoded, signatureEncoded] = parts;
  if (!payloadEncoded || !signatureEncoded) return null;

  const signatureBytes = base64UrlToBytes(signatureEncoded);
  if (!signatureBytes) return null;

  try {
    const key = await importHmacKey();
    const valid = await crypto.subtle.verify(
      "HMAC",
      key,
      signatureBytes as BufferSource,
      new TextEncoder().encode(payloadEncoded)
    );
    if (!valid) return null;

    const payloadBytes = base64UrlToBytes(payloadEncoded);
    if (!payloadBytes) return null;

    const parsed = JSON.parse(
      new TextDecoder().decode(payloadBytes)
    ) as Partial<AdminSessionPayload>;

    if (
      typeof parsed.sub !== "string" ||
      typeof parsed.email !== "string" ||
      typeof parsed.nombre !== "string" ||
      (parsed.rol !== "COORDINADOR" && parsed.rol !== "EDITOR") ||
      typeof parsed.exp !== "number"
    ) {
      return null;
    }

    const now = Math.floor(Date.now() / 1000);
    if (parsed.exp <= now) return null;

    return parsed as AdminSessionPayload;
  } catch {
    return null;
  }
}

/**
 * Evita ataques de Open Redirect: solo permite rutas internas bajo /admin
 * distintas de /admin/login.
 */
export function sanitizeAdminRedirect(nextPath: string | null | undefined): string {
  if (!nextPath || typeof nextPath !== "string") return "/admin";
  const trimmed = nextPath.trim();
  if (
    !trimmed.startsWith("/admin") ||
    trimmed.startsWith("//") ||
    trimmed.startsWith("/admin/login") ||
    /[\r\n\\]/.test(trimmed)
  ) {
    return "/admin";
  }
  return trimmed;
}
