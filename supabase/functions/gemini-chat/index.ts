import {
  consumeRateLimit,
  getClientIp,
  getCors,
  hashSubject,
  isJsonContentType,
  jsonResponse,
  preflightResponse,
  readTextLimited,
  verifyTurnstile,
} from "../_shared/security.ts";
import { SYSTEM_PROMPT } from "../_shared/prompt.ts";

const GEMINI_MODEL = "gemini-2.5-flash-lite";
const OPENROUTER_MODEL = "nvidia/nemotron-3.5-lightning:free";
const MAX_BODY_BYTES = 32 * 1024;
const MAX_MESSAGES = 20;
const MAX_MESSAGE_CHARS = 2000;
const MAX_TOTAL_CHARS = 12000;
const MAX_OUTPUT_TOKENS = 500;
const TEMPERATURE = 0.7;

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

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

  if (!isJsonContentType(req)) {
    return jsonResponse(
      { error: "Content-Type must be application/json" },
      415,
      cors.headers,
    );
  }

  try {
    const rawBody = await readTextLimited(req, MAX_BODY_BYTES);
    if (rawBody === null) {
      return jsonResponse({ error: "Request is too large" }, 413, cors.headers);
    }

    let body: unknown;
    try {
      body = JSON.parse(rawBody);
    } catch {
      return jsonResponse({ error: "Invalid JSON body" }, 400, cors.headers);
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return jsonResponse({ error: "Invalid request body" }, 400, cors.headers);
    }

    const payload = body as Record<string, unknown>;
    const rawMessages = payload.messages;

    if (
      !Array.isArray(rawMessages) ||
      rawMessages.length < 1 ||
      rawMessages.length > MAX_MESSAGES
    ) {
      return jsonResponse(
        { error: "Invalid message count" },
        400,
        cors.headers,
      );
    }

    const messages: ChatMessage[] = [];
    let totalChars = 0;

    for (const item of rawMessages) {
      if (!item || typeof item !== "object" || Array.isArray(item)) {
        return jsonResponse(
          { error: "Invalid message format" },
          400,
          cors.headers,
        );
      }

      const message = item as Record<string, unknown>;
      const rawRole = message.role;

      // Client-supplied system instructions are never trusted or forwarded.
      if (rawRole === "system") continue;

      const role =
        rawRole === "user"
          ? "user"
          : rawRole === "assistant" || rawRole === "model"
            ? "assistant"
            : null;

      if (!role) {
        return jsonResponse(
          { error: "Invalid message role" },
          400,
          cors.headers,
        );
      }

      if (typeof message.content !== "string") {
        return jsonResponse(
          { error: "Invalid message content" },
          400,
          cors.headers,
        );
      }

      const content = message.content.trim();
      if (content.length < 1 || content.length > MAX_MESSAGE_CHARS) {
        return jsonResponse(
          { error: "Message length is out of bounds" },
          400,
          cors.headers,
        );
      }

      totalChars += content.length;
      if (totalChars > MAX_TOTAL_CHARS) {
        return jsonResponse(
          { error: "Conversation is too long" },
          400,
          cors.headers,
        );
      }

      messages.push({ role, content });
    }

    if (messages.length === 0 || !messages.some((m) => m.role === "user")) {
      return jsonResponse(
        { error: "At least one user message is required" },
        400,
        cors.headers,
      );
    }

    if (!Deno.env.get("GEMINI_API_KEY")) {
      console.error("Chatbot Gemini secret is not configured");
      return jsonResponse(
        { error: "Chatbot is temporarily unavailable." },
        503,
        cors.headers,
      );
    }

    const clientIp = getClientIp(req);
    const ipHash = await hashSubject(`ip:${clientIp}`);

    const minuteLimit = await consumeRateLimit(
      "chat_ip_minute",
      ipHash,
      12,
      60,
    );
    if (!minuteLimit.allowed) {
      return jsonResponse(
        { error: "Too many requests. Please try again shortly." },
        429,
        cors.headers,
        { "Retry-After": String(minuteLimit.retryAfterSeconds) },
      );
    }

    const dailyLimit = await consumeRateLimit(
      "chat_ip_day",
      ipHash,
      80,
      86400,
    );
    if (!dailyLimit.allowed) {
      return jsonResponse(
        { error: "Daily chat limit reached. Please try again tomorrow." },
        429,
        cors.headers,
        { "Retry-After": String(dailyLimit.retryAfterSeconds) },
      );
    }

    const globalHash = await hashSubject("global");
    const globalLimit = await consumeRateLimit(
      "chat_global_day",
      globalHash,
      2000,
      86400,
    );
    if (!globalLimit.allowed) {
      return jsonResponse(
        { error: "Chatbot is temporarily unavailable." },
        429,
        cors.headers,
        { "Retry-After": String(globalLimit.retryAfterSeconds) },
      );
    }

    const turnstileToken =
      payload.turnstileToken ?? payload.turnstile_token ?? null;
    const turnstileOk = await verifyTurnstile(turnstileToken, clientIp);
    if (!turnstileOk) {
      return jsonResponse(
        { error: "Security check failed. Please try again." },
        403,
        cors.headers,
      );
    }

    const geminiKey = Deno.env.get("GEMINI_API_KEY")!;
    const contents = messages.map((message) => ({
      role: message.role === "assistant" ? "model" : "user",
      parts: [{ text: message.content }],
    }));

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:streamGenerateContent?alt=sse`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": geminiKey,
        },
        body: JSON.stringify({
          contents,
          systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
          generationConfig: {
            temperature: TEMPERATURE,
            maxOutputTokens: MAX_OUTPUT_TOKENS,
          },
        }),
      },
    );

    if (!response.ok || !response.body) {
      const upstreamError = await response.text().catch(() => "");
      console.error(
        "Gemini upstream error",
        response.status,
        upstreamError.slice(0, 300),
      );

      const openRouterKey = Deno.env.get("OPENROUTER_API_KEY");
      if (openRouterKey) {
        const fallback = await fetch(
          "https://openrouter.ai/api/v1/chat/completions",
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${openRouterKey}`,
              "Content-Type": "application/json",
              "HTTP-Referer": "https://sahedalomsumit.com",
              "X-Title": "Sahed Portfolio Bot",
            },
            body: JSON.stringify({
              model: OPENROUTER_MODEL,
              messages: [
                { role: "system", content: SYSTEM_PROMPT },
                ...messages,
              ],
              temperature: TEMPERATURE,
              max_tokens: MAX_OUTPUT_TOKENS,
              reasoning: { enabled: false },
              stream: true,
            }),
          },
        );

        if (fallback.ok && fallback.body) {
          return new Response(fallback.body, {
            status: 200,
            headers: {
              ...cors.headers,
              "Content-Type": "text/event-stream; charset=utf-8",
              "Cache-Control": "no-store",
              "X-Content-Type-Options": "nosniff",
            },
          });
        }

        const fallbackError = await fallback.text().catch(() => "");
        console.error(
          "OpenRouter fallback error",
          fallback.status,
          fallbackError.slice(0, 300),
        );
      }

      return jsonResponse(
        { error: "AI service is temporarily unavailable." },
        502,
        cors.headers,
      );
    }

    const reader = response.body.getReader();
    const encoder = new TextEncoder();
    const decoder = new TextDecoder();

    const stream = new ReadableStream({
      async start(controller) {
        let buffer = "";

        const emitText = (text: string) => {
          if (!text) return;
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({
                choices: [{ delta: { content: text } }],
              })}\n\n`,
            ),
          );
        };

        const processLine = (line: string) => {
          const trimmed = line.trim();
          if (!trimmed.startsWith("data:")) return;
          const data = trimmed.slice(5).trim();
          if (!data || data === "[DONE]") return;

          try {
            const chunk = JSON.parse(data);
            const text =
              chunk?.candidates?.[0]?.content?.parts
                ?.map((part: { text?: string }) => part?.text ?? "")
                .join("") ?? "";
            emitText(text);
          } catch {
            // Ignore incomplete/non-JSON SSE lines.
          }
        };

        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split(/\r?\n/);
            buffer = lines.pop() ?? "";

            for (const line of lines) processLine(line);
          }

          if (buffer) processLine(buffer);
          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
        } catch (error) {
          console.error(
            "Gemini stream error",
            error instanceof Error ? error.message : "unknown",
          );
          controller.error(error);
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        ...cors.headers,
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error(
      "gemini-chat error",
      error instanceof Error ? error.message : "unknown",
    );
    return jsonResponse(
      { error: "Unable to process request." },
      500,
      cors.headers,
    );
  }
});
