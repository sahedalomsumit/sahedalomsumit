export type CorsInfo = {
  allowed: boolean;
  origin: string | null;
  headers: Record<string, string>;
};

const DEFAULT_ORIGINS = [
  "https://sahedalomsumit.com",
  "https://www.sahedalomsumit.com",
];

export function getAllowedOrigins(): string[] {
  const raw = Deno.env.get("ALLOWED_ORIGINS");
  if (!raw) return DEFAULT_ORIGINS;
  return raw
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
}

export function getCors(req: Request): CorsInfo {
  const origin = req.headers.get("origin");
  const allowedOrigins = getAllowedOrigins();

  if (!origin) {
    return { allowed: true, origin: null, headers: { Vary: "Origin" } };
  }

  if (!allowedOrigins.includes(origin)) {
    return { allowed: false, origin, headers: { Vary: "Origin" } };
  }

  return {
    allowed: true,
    origin,
    headers: {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Headers":
        "authorization, x-client-info, apikey, content-type",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Max-Age": "86400",
      Vary: "Origin",
    },
  };
}

export function jsonResponse(
  body: unknown,
  status: number,
  corsHeaders: Record<string, string>,
  extraHeaders: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      ...extraHeaders,
    },
  });
}

export function preflightResponse(corsHeaders: Record<string, string>): Response {
  return new Response(null, {
    status: 204,
    headers: {
      ...corsHeaders,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export function getClientIp(req: Request): string {
  const cfIp = req.headers.get("cf-connecting-ip");
  if (cfIp) return cfIp.trim();

  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();

  const realIp = req.headers.get("x-real-ip");
  return realIp ? realIp.trim() : "unknown";
}

export function isJsonContentType(req: Request): boolean {
  const contentType = req.headers.get("content-type") ?? "";
  return contentType.toLowerCase().startsWith("application/json");
}

export function isMultipartContentType(req: Request): boolean {
  const contentType = req.headers.get("content-type") ?? "";
  return contentType.toLowerCase().startsWith("multipart/form-data");
}

export async function readTextLimited(
  req: Request,
  maxBytes: number,
): Promise<string | null> {
  const contentLength = req.headers.get("content-length");
  if (contentLength && Number(contentLength) > maxBytes) return null;

  const buffer = await req.arrayBuffer();
  if (buffer.byteLength > maxBytes) return null;

  return new TextDecoder().decode(buffer);
}

export async function readArrayBufferLimited(
  req: Request,
  maxBytes: number,
): Promise<ArrayBuffer | null> {
  const contentLength = req.headers.get("content-length");
  if (contentLength && Number(contentLength) > maxBytes) return null;

  const buffer = await req.arrayBuffer();
  if (buffer.byteLength > maxBytes) return null;

  return buffer;
}

export function getServiceConfig(): { url: string; key: string } {
  const url = Deno.env.get("SUPABASE_URL");
  const key =
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ??
    Deno.env.get("SUPABASE_SECRET_KEY");

  if (!url || !key) {
    throw new Error("Supabase service configuration unavailable");
  }

  return { url, key };
}

export async function hashSubject(subject: string): Promise<string> {
  const salt =
    Deno.env.get("RATE_LIMIT_SALT") ??
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ??
    Deno.env.get("SUPABASE_SECRET_KEY");

  if (!salt) throw new Error("Rate limit salt unavailable");

  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(salt),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(subject),
  );
  return Array.from(new Uint8Array(signature))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export async function consumeRateLimit(
  bucket: string,
  subjectHash: string,
  limit: number,
  windowSeconds: number,
): Promise<{ allowed: boolean; remaining: number; retryAfterSeconds: number }> {
  const { url, key } = getServiceConfig();
  const response = await fetch(`${url}/rest/v1/rpc/consume_rate_limit`, {
    method: "POST",
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      p_bucket: bucket,
      p_subject_hash: subjectHash,
      p_limit: limit,
      p_window_seconds: windowSeconds,
    }),
  });

  if (!response.ok) {
    throw new Error(`Rate limit service failed with ${response.status}`);
  }

  const data = await response.json();
  const row = Array.isArray(data) ? data[0] : data;

  return {
    allowed: Boolean(row?.allowed),
    remaining: Number(row?.remaining ?? 0),
    retryAfterSeconds: Math.max(
      1,
      Number(row?.retry_after_seconds ?? windowSeconds),
    ),
  };
}

export async function verifyTurnstile(
  token: unknown,
  remoteIp: string,
): Promise<boolean> {
  const secret = Deno.env.get("TURNSTILE_SECRET_KEY");
  // Turnstile is optional until a widget/secret is configured.
  // Rate limiting, validation, CORS, and body limits remain active.
  if (!secret) return true;

  if (typeof token !== "string") return false;
  const trimmed = token.trim();
  if (trimmed.length < 1 || trimmed.length > 2048) return false;

  const form = new URLSearchParams();
  form.set("secret", secret);
  form.set("response", trimmed);
  if (remoteIp && remoteIp !== "unknown") form.set("remoteip", remoteIp);

  const response = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      body: form,
    },
  );

  if (!response.ok) return false;

  const data = await response.json().catch(() => null);
  return data?.success === true;
}
