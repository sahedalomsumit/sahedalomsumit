'use client';

import { useState, useRef, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { getTurnstileToken } from "../lib/turnstile";

const CHATBOT_ICON_SRC = "/img/ask-sahed-icon-only-sahedalomsumit.svg?v=2";

const ALLOWED_BOT_TAGS = new Set(["B", "STRONG", "I", "EM", "BR"]);
const DROPPED_BOT_TAGS = new Set([
  "SCRIPT",
  "STYLE",
  "IFRAME",
  "OBJECT",
  "EMBED",
  "LINK",
  "META",
  "SVG",
  "MATH",
]);

function sanitizeBotHtml(html) {
  if (typeof DOMParser === "undefined") {
    return html.replace(/<[^>]*>/g, "");
  }

  const doc = new DOMParser().parseFromString(html, "text/html");

  const clean = (parent) => {
    for (const child of Array.from(parent.childNodes)) {
      if (child.nodeType === Node.TEXT_NODE) continue;
      if (child.nodeType !== Node.ELEMENT_NODE) {
        child.remove();
        continue;
      }

      const tag = child.tagName;
      if (DROPPED_BOT_TAGS.has(tag)) {
        child.remove();
        continue;
      }

      clean(child);

      if (!ALLOWED_BOT_TAGS.has(tag)) {
        while (child.firstChild) {
          parent.insertBefore(child.firstChild, child);
        }
        parent.removeChild(child);
      } else {
        for (const attr of Array.from(child.attributes)) {
          child.removeAttribute(attr.name);
        }
      }
    }
  };

  clean(doc.body);
  return doc.body.innerHTML;
}

function formatBotText(raw) {
  const withMarkup = raw
    .replace(/\*\*(.*?)\*\*/g, "<b>$1</b>")
    .replace(/\*(.*?)\*/g, "<i>$1</i>")
    .replace(/\n/g, "<br>");
  return sanitizeBotHtml(withMarkup);
}

// ════════════════════════════════════════════════════
//  💬  SUGGESTION CHIPS — Curated from FAQ
// ════════════════════════════════════════════════════
const SUGGESTIONS = [
  "Tell me about yourself",
  "What services do you offer?",
  "What is your hourly rate?",
  "How much does a website cost?",
  "What's your tech stack?",
  "What's your payment structure?",
  "How can I get in touch?",
];
const fmt = (d) =>
  d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

// ════════════════════════════════════════════════════
//  MAIN COMPONENT
// ════════════════════════════════════════════════════
export default function SahedChatbot() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [input, setInput] = useState("");
  const [activeSource, setActiveSource] = useState(null);
  const [history, setHistory] = useState([]);
  const [messages, setMessages] = useState([
    {
      role: "bot",
      text: "Hey! 👋 I'm Sahed's AI Assistant. <br>Feel free to ask me anything about his services, pricing, payment options, availability, projects, or how to get in touch.",
      time: fmt(new Date()),
    },
  ]);

  const bottomRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = Math.min(ta.scrollHeight, 100) + "px";
  }, [input]);

  // ── Send to AI Assistant ──────────────────────────────
  const sendMessage = async (text) => {
    const q = text.trim();
    if (!q || loading) return;

    const now = fmt(new Date());
    setMessages((m) => [...m, { role: "user", text: q, time: now }]);
    setInput("");
    setLoading(true);
    setActiveSource(null);

    // Initial empty bot message for streaming
    setMessages((m) => [
      ...m,
      { role: "bot", text: "", time: fmt(new Date()), isStreaming: true },
    ]);

    try {
      const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
        throw new Error("Chatbot is not configured.");
      }

      const turnstileToken = await getTurnstileToken("chat");

      let session = null;
      if (supabase) {
        const sessionResult = await supabase.auth.getSession();
        session = sessionResult?.data?.session || null;
      }

      const response = await fetch(
        `${SUPABASE_URL}/functions/v1/gemini-chat`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
            ...(session?.access_token && {
              "X-Client-Info": `supabase-js-v2`,
              Authorization: `Bearer ${session.access_token}`,
            }),
          },
          body: JSON.stringify({
            messages: [
              ...history.map((h) => ({
                role: h.role === "model" ? "assistant" : h.role,
                content: h.parts[0].text,
              })),
              { role: "user", content: q },
            ],
            ...(turnstileToken ? { turnstileToken } : {}),
          }),
        },
      );

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        const message =
          typeof errData.error === "string" && errData.error.length < 160
            ? errData.error
            : "Chatbot is temporarily unavailable. Please try again later.";
        throw new Error(message);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let fullContent = "";
      let buffer = "";

      const handleLine = (line) => {
        if (!line.startsWith("data:")) return;
        const dataStr = line.slice(5).trim();
        if (!dataStr || dataStr === "[DONE]") return;

        try {
          const data = JSON.parse(dataStr);
          const content = data.choices?.[0]?.delta?.content || "";
          if (content) {
            fullContent += content;
            const rendered = formatBotText(fullContent);
            setMessages((m) => {
              const newMsgs = [...m];
              const last = newMsgs[newMsgs.length - 1];
              last.text = rendered;
              return newMsgs;
            });
          }
        } catch {
          // Ignore non-JSON lines
        }
      };

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() ?? "";
        for (const line of lines) handleLine(line);
      }
      if (buffer) handleLine(buffer);

      // Final processing: Extract [SOURCE:...] tag
      let source = "faq";
      const match = fullContent.match(/\[SOURCE:(faq|website|fallback)\]/i);
      if (match) source = match[1].toLowerCase();

      const cleanReply = formatBotText(
        fullContent
          .replace(/\[SOURCE:(faq|website|fallback)\]/gi, "")
          .trim(),
      );

      setActiveSource(source);
      setMessages((m) => {
        const newMsgs = [...m];
        newMsgs[newMsgs.length - 1] = {
          role: "bot",
          text: cleanReply,
          time: fmt(new Date()),
          source,
          isStreaming: false,
        };
        return newMsgs;
      });

      setHistory((h) => [
        ...h,
        { role: "user", parts: [{ text: q }] },
        { role: "model", parts: [{ text: cleanReply }] },
      ]);
    } catch (err) {
      console.error("Chatbot request failed:", err?.message || "unknown");
      setMessages((m) => {
        const newMsgs = [...m];
        newMsgs[newMsgs.length - 1] = {
          role: "bot",
          text: `⚠️ <b>Service Error:</b> ${sanitizeBotHtml(
            err?.message || "Please try again later.",
          )}`,
          time: fmt(new Date()),
          isStreaming: false,
        };
        return newMsgs;
      });
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const sourceMeta = {
    faq: { label: "📄 FAQ", tip: "Answered from FAQ doc" },
    website: { label: "🌐 Website", tip: "Answered from portfolio site" },
    fallback: { label: "📬 Contact", tip: "Redirected to Sahed" },
  };

  // ── RENDER ──────────────────────────────────────
  return (
    <div className="chatbot-position fixed bottom-4 right-4 md:bottom-[26px] md:right-[26px] z-[99999] w-[58px] h-[58px]">
      {open && (
        <div
          className="!absolute bottom-[72px] right-0 w-[calc(100vw-32px)] sm:w-[385px] h-[calc(100dvh-120px)] sm:h-[590px] max-h-[calc(100dvh-120px)] bento-card flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-300"
        >
          {/* Header */}
          <div className="p-4 px-[18px] bg-[var(--bg-secondary)] border-b border-[var(--border)] flex items-center gap-[11px] shrink-0">
            <div className="w-10 h-10 flex items-center justify-center font-bold text-[13px] text-[var(--hire-btn-text)] font-mono">
              <img className="w-full h-full object-contain" src={CHATBOT_ICON_SRC} alt="" />
            </div>
            <div className="flex-1">
              <div className="font-bold text-sm text-[var(--text-main)] tracking-wide mono">
                Ask Sahed
              </div>
              <div className="text-[11px] text-[var(--text-muted)] mt-0.5 flex items-center gap-1.5 font-bold tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-[#4ade80] animate-pulse" />
                Sahed's AI Assistant · Always Online
              </div>
            </div>
            <button
              className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--card-hover-bg)] transition-all"
              onClick={() => setOpen(false)}
              aria-label="Close"
            >
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          {/* Source indicator — shows which source answered */}
          {activeSource && (
            <div className="pt-2 px-4 flex gap-1.5 items-center shrink-0">
              {Object.entries(sourceMeta).map(([key, { label }]) => (
                <span
                  key={key}
                  className={`text-[10px] px-2.5 py-0.5 rounded-md border transition-all font-medium tracking-tight ${activeSource === key ? "text-[var(--accent-light)] border-[var(--accent)] bg-[var(--accent-glow)]" : "border-[var(--border)] text-[var(--text-muted)] bg-[var(--card-hover-bg)]"}`}
                  title={sourceMeta[key].tip}
                >
                  {label}
                </span>
              ))}
            </div>
          )}

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 pb-2.5 flex flex-col gap-3 scroll-smooth scrollbar-thin scrollbar-thumb-white/10">
            {messages.map((m, i) => {
              if (m.role === "bot" && !m.text && m.isStreaming) return null;
              return (
                <div key={i}>
                  <div
                    className={`flex gap-2 items-end ${m.role === "user" ? "flex-row-reverse" : ""}`}
                  >
                    {m.role === "bot" && (
                      <div className="w-6 h-6 flex items-center justify-center font-bold text-[9px] text-[var(--hire-btn-text)] shrink-0 mb-1">
                        <img
                          className="w-full h-full object-contain"
                          src={CHATBOT_ICON_SRC}
                          alt=""
                        />
                      </div>
                    )}
                    <div
                      className={`max-w-[85%] p-3 px-4 rounded-xl text-[13.5px] leading-relaxed break-words ${m.role === "bot" ? "bg-[var(--card-hover-bg)] text-[var(--text-main)] border border-[var(--border)] rounded-bl-[4px]" : "bg-[var(--accent)] text-[var(--hire-btn-text)] rounded-br-[4px]"}`}
                      dangerouslySetInnerHTML={{ __html: m.text }}
                    />
                  </div>
                  <div
                    className={`text-[10px] text-[var(--text-muted)] mt-1 px-1 ${m.role === "bot" ? "pl-[31px]" : "text-right"}`}
                  >
                    {m.time}
                  </div>
                  {i === 0 && (
                    <div className="p-2 pl-[31px] pb-2.5 flex flex-wrap gap-2 shrink-0 animate-in fade-in slide-in-from-bottom-2 delay-300 duration-500">
                      {SUGGESTIONS.map((s) => (
                        <button
                          key={s}
                          className="bg-[var(--card-hover-bg)] border border-[var(--border)] text-[var(--text-main)] text-[11.5px] px-3.5 py-1.5 rounded-lg transition-all hover:bg-[var(--accent-glow)] hover:border-[var(--accent)] hover:-translate-y-0.5 font-medium"
                          onClick={() => sendMessage(s)}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {loading && (
              <div className="flex gap-2 items-end">
                <div className="w-6 h-6 flex items-center justify-center font-bold text-[9px] text-[var(--hire-btn-text)] shrink-0 mb-1">
                  <img
                    className="w-full h-full object-contain"
                    src={CHATBOT_ICON_SRC}
                    alt=""
                  />
                </div>
                <div className="bg-[var(--card-hover-bg)] text-[var(--text-main)] border border-[var(--border)] p-3 px-4 rounded-xl rounded-bl-[4px]">
                  <div className="flex gap-1.5 items-center py-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--text-muted)] animate-bounce" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--text-muted)] animate-bounce [animation-delay:0.2s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--text-muted)] animate-bounce [animation-delay:0.4s]" />
                  </div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="p-3 px-4 pb-4 bg-[var(--bg-secondary)] border-t border-[var(--border)] flex gap-2.5 items-end shrink-0">
            <div className="flex-1 bg-[var(--card-hover-bg)] border border-[var(--border)] rounded-lg focus-within:border-[var(--accent)] transition-colors duration-200 overflow-hidden">
              <textarea
                ref={textareaRef}
                className="block w-full bg-transparent border-none text-[var(--text-main)] text-[13.5px] p-2.5 px-3.5 resize-none outline-none max-h-[100px] leading-normal placeholder:text-[var(--text-muted)]"
                style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
                rows={1}
                placeholder="Ask me anything…"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKey}
                disabled={loading}
              />
            </div>
            <button
              className="w-10 h-10 rounded-lg bg-[var(--accent)] flex items-center justify-center shrink-0 transition-all hover:scale-105 active:scale-95 disabled:opacity-35 disabled:grayscale"
              onClick={() => sendMessage(input)}
              disabled={!input.trim() || loading}
              aria-label="Send"
            >
              <svg
                viewBox="0 0 24 24"
                className="w-[18px] h-[18px] fill-[var(--hire-btn-text)]"
              >
                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* Trigger button */}
      <button
        className="chatbot-trigger w-[58px] h-[58px] bg-[var(--accent)] flex items-center justify-center transition-all hover:scale-105 active:scale-95 relative"
        style={{ boxShadow: "0 8px 30px var(--accent-glow)" }}
        onClick={() => setOpen((o) => !o)}
        aria-label="Open chat"
      >
        <img
          className="w-full h-full object-contain"
          src={CHATBOT_ICON_SRC}
          alt=""
        />
      </button>
    </div>
  );
}
