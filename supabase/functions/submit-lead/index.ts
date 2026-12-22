import {
  consumeRateLimit,
  getClientIp,
  getCors,
  getServiceConfig,
  hashSubject,
  isMultipartContentType,
  jsonResponse,
  preflightResponse,
  readArrayBufferLimited,
  verifyTurnstile,
} from "../_shared/security.ts";

const MAX_BODY_BYTES = 6 * 1024 * 1024;
const MAX_PDF_BYTES = 5 * 1024 * 1024;
const SERVICE_VALUES = new Set(["design", "dev", "full"]);
const MODEL_VALUES = new Set(["landing", "business", "custom"]);
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const CONTROL_CHARS = /[\u0000-\u001f\u007f]/;

type ServiceScope = "design" | "dev" | "full";
type BlueprintModel = "landing" | "business" | "custom";

type Estimate = {
  hours_min: number;
  hours_max: number;
  price_min: number;
  price_max: number;
  fixed_price: number;
};

function getTrimmedString(
  form: FormData,
  key: string,
  minLength: number,
  maxLength: number,
): string | null {
  const value = form.get(key);
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (trimmed.length < minLength || trimmed.length > maxLength) return null;
  if (CONTROL_CHARS.test(trimmed)) return null;
  return trimmed;
}

function calculateEstimate(
  scope: ServiceScope,
  model: BlueprintModel,
  additionalPages: number,
): Estimate {
  const HOURLY_RATE = 30;
  const BASE_HOME_H = 10;
  const BASE_PAGE_H = 5;

  let pageCount = 0;
  if (model === "business") pageCount = 4;
  else if (model === "custom") pageCount = additionalPages;

  const factor = scope === "full" ? 1.5 : 1.0;
  const homeH = BASE_HOME_H * factor;
  const pageH = BASE_PAGE_H * factor;

  const homeMinH = Math.floor(homeH * 0.8);
  const homeMaxH = Math.ceil(homeH * 1.2);
  const pageTotalH = pageCount * pageH;
  const pageMinH = Math.floor(pageTotalH * 0.8);
  const pageMaxH = Math.ceil(pageTotalH * 1.2);

  const totalH = homeH + pageTotalH;
  const totalMinH = homeMinH + pageMinH;
  const totalMaxH = homeMaxH + pageMaxH;

  return {
    hours_min: totalMinH,
    hours_max: totalMaxH,
    price_min: totalMinH * HOURLY_RATE,
    price_max: totalMaxH * HOURLY_RATE,
    fixed_price: Math.round(totalH * HOURLY_RATE),
  };
}

function generateReferenceNumber(): string {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  const suffix = Array.from(bytes)
    .map((byte) => alphabet[byte % alphabet.length])
    .join("");
  return `${yy}${mm}${dd}${suffix}`;
}

function hasPdfMagic(bytes: Uint8Array): boolean {
  return (
    bytes.length >= 5 &&
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46 &&
    bytes[4] === 0x2d
  );
}

async function uploadPdf(
  path: string,
  bytes: Uint8Array,
  config: { url: string; key: string },
): Promise<Response> {
  return await fetch(
    `${config.url}/storage/v1/object/blueprints/${encodeURIComponent(path)}`,
    {
      method: "POST",
      headers: {
        apikey: config.key,
        Authorization: `Bearer ${config.key}`,
        "Content-Type": "application/pdf",
        "x-upsert": "false",
      },
      body: bytes.buffer as ArrayBuffer,
    },
  );
}

async function deletePdf(
  path: string,
  config: { url: string; key: string },
): Promise<void> {
  try {
    await fetch(
      `${config.url}/storage/v1/object/blueprints/${encodeURIComponent(path)}`,
      {
        method: "DELETE",
        headers: {
          apikey: config.key,
          Authorization: `Bearer ${config.key}`,
        },
      },
    );
  } catch {
    // Best-effort cleanup only.
  }
}

async function insertLead(
  row: Record<string, unknown>,
  config: { url: string; key: string },
): Promise<Response> {
  return await fetch(`${config.url}/rest/v1/blueprint_leads`, {
    method: "POST",
    headers: {
      apikey: config.key,
      Authorization: `Bearer ${config.key}`,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: JSON.stringify(row),
  });
}

Deno.serve(async (req: Request) => {
  const cors = getCors(req);
  if (!cors.allowed) {
    return jsonResponse({ error: "Origin not allowed" }, 403, cors.headers);
  }

  if (req.method === "OPTIONS") {
    return preflightResponse(cors.headers);
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405, cors.headers, {
      Allow: "POST, OPTIONS",
    });
  }

  if (!isMultipartContentType(req)) {
    return jsonResponse(
      { error: "Content-Type must be multipart/form-data" },
      415,
      cors.headers,
    );
  }

  try {
    const buffer = await readArrayBufferLimited(req, MAX_BODY_BYTES);
    if (buffer === null) {
      return jsonResponse({ error: "Request is too large" }, 413, cors.headers);
    }

    const contentType = req.headers.get("content-type")!;
    let form: FormData;
    try {
      form = await new Request("http://localhost", {
        method: "POST",
        headers: { "content-type": contentType },
        body: buffer,
      }).formData();
    } catch {
      return jsonResponse(
        { error: "Invalid form submission" },
        400,
        cors.headers,
      );
    }

    const firstName = getTrimmedString(form, "first_name", 1, 80);
    const emailRaw = getTrimmedString(form, "email", 3, 254);
    const projectName = getTrimmedString(form, "project_name", 1, 120);
    const selectedServiceRaw = getTrimmedString(form, "selected_service", 1, 20);
    const blueprintModelRaw = getTrimmedString(form, "blueprint_model", 1, 20);
    const additionalPagesRaw = getTrimmedString(form, "additional_pages", 1, 2);
    const turnstileToken = form.get("turnstile_token");

    if (
      !firstName ||
      !emailRaw ||
      !EMAIL_REGEX.test(emailRaw) ||
      !projectName ||
      !selectedServiceRaw ||
      !SERVICE_VALUES.has(selectedServiceRaw) ||
      !blueprintModelRaw ||
      !MODEL_VALUES.has(blueprintModelRaw) ||
      !additionalPagesRaw ||
      !/^\d{1,2}$/.test(additionalPagesRaw) ||
      (Deno.env.get("TURNSTILE_SECRET_KEY") &&
        typeof turnstileToken !== "string")
    ) {
      return jsonResponse(
        { error: "Please check the submitted form fields." },
        400,
        cors.headers,
      );
    }

    const selectedService = selectedServiceRaw as ServiceScope;
    const blueprintModel = blueprintModelRaw as BlueprintModel;
    const submittedAdditionalPages = Number.parseInt(additionalPagesRaw, 10);
    if (
      !Number.isInteger(submittedAdditionalPages) ||
      submittedAdditionalPages < 0 ||
      submittedAdditionalPages > 20
    ) {
      return jsonResponse(
        { error: "Please check the submitted form fields." },
        400,
        cors.headers,
      );
    }

    const additionalPages =
      blueprintModel === "custom" ? submittedAdditionalPages : 0;
    const email = emailRaw.toLowerCase();

    const pdf = form.get("pdf");
    if (!(pdf instanceof File) || pdf.size < 1 || pdf.size > MAX_PDF_BYTES) {
      return jsonResponse(
        { error: "A valid PDF under 5 MB is required." },
        400,
        cors.headers,
      );
    }

    const pdfBytes = new Uint8Array(await pdf.arrayBuffer());
    if (pdfBytes.byteLength > MAX_PDF_BYTES || !hasPdfMagic(pdfBytes)) {
      return jsonResponse(
        { error: "A valid PDF under 5 MB is required." },
        400,
        cors.headers,
      );
    }

    const config = getServiceConfig();
    const clientIp = getClientIp(req);
    const ipHash = await hashSubject(`ip:${clientIp}`);

    const ipShortLimit = await consumeRateLimit(
      "lead_ip_10min",
      ipHash,
      3,
      600,
    );
    if (!ipShortLimit.allowed) {
      return jsonResponse(
        { error: "Too many submissions. Please try again later." },
        429,
        cors.headers,
        { "Retry-After": String(ipShortLimit.retryAfterSeconds) },
      );
    }

    const ipDailyLimit = await consumeRateLimit(
      "lead_ip_day",
      ipHash,
      10,
      86400,
    );
    if (!ipDailyLimit.allowed) {
      return jsonResponse(
        { error: "Daily submission limit reached. Please try again tomorrow." },
        429,
        cors.headers,
        { "Retry-After": String(ipDailyLimit.retryAfterSeconds) },
      );
    }

    const turnstileOk = await verifyTurnstile(turnstileToken, clientIp);
    if (!turnstileOk) {
      return jsonResponse(
        { error: "Security check failed. Please try again." },
        403,
        cors.headers,
      );
    }

    const emailHash = await hashSubject(`email:${email}`);
    const emailLimit = await consumeRateLimit(
      "lead_email_hour",
      emailHash,
      3,
      3600,
    );
    if (!emailLimit.allowed) {
      return jsonResponse(
        { error: "Too many submissions for this email. Please try again later." },
        429,
        cors.headers,
        { "Retry-After": String(emailLimit.retryAfterSeconds) },
      );
    }

    const globalHash = await hashSubject("global");
    const globalLimit = await consumeRateLimit(
      "lead_global_day",
      globalHash,
      200,
      86400,
    );
    if (!globalLimit.allowed) {
      return jsonResponse(
        { error: "Estimate submission is temporarily unavailable." },
        429,
        cors.headers,
        { "Retry-After": String(globalLimit.retryAfterSeconds) },
      );
    }

    const estimate = calculateEstimate(
      selectedService,
      blueprintModel,
      additionalPages,
    );

    for (let attempt = 0; attempt < 3; attempt++) {
      const referenceNumber = generateReferenceNumber();
      const path = `${referenceNumber}.pdf`;
      let pdfPath: string | null = null;
      let warning: string | undefined;

      const uploadResponse = await uploadPdf(path, pdfBytes, config);
      if (uploadResponse.ok) {
        pdfPath = path;
      } else if (uploadResponse.status === 409) {
        continue;
      } else {
        console.error("Blueprint PDF upload failed", uploadResponse.status);
        warning = "Estimate saved, but the PDF upload failed.";
      }

      const insertResponse = await insertLead(
        {
          first_name: firstName,
          email,
          project_name: projectName,
          reference_number: referenceNumber,
          pdf_path: pdfPath,
          selected_service: selectedService,
          blueprint_model: blueprintModel,
          additional_pages: additionalPages,
          hours_min: estimate.hours_min,
          hours_max: estimate.hours_max,
          price_min: estimate.price_min,
          price_max: estimate.price_max,
          fixed_price: estimate.fixed_price,
        },
        config,
      );

      if (insertResponse.ok) {
        return jsonResponse(
          {
            reference_number: referenceNumber,
            pdf_path: pdfPath,
            ...(warning ? { warning } : {}),
          },
          201,
          cors.headers,
        );
      }

      const errorBody = await insertResponse.text().catch(() => "");
      if (insertResponse.status === 409 && errorBody.includes("23505")) {
        if (pdfPath) await deletePdf(pdfPath, config);
        continue;
      }

      console.error("Blueprint lead insert failed", insertResponse.status);
      if (pdfPath) await deletePdf(pdfPath, config);
      return jsonResponse(
        { error: "Unable to save your estimate. Please try again." },
        500,
        cors.headers,
      );
    }

    return jsonResponse(
      { error: "Unable to save your estimate. Please try again." },
      500,
      cors.headers,
    );
  } catch (error) {
    console.error(
      "submit-lead error",
      error instanceof Error ? error.message : "unknown",
    );
    return jsonResponse(
      { error: "Unable to process request." },
      500,
      cors.headers,
    );
  }
});
