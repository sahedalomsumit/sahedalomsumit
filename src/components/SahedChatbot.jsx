import { useState, useRef, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { BLOG_ENABLED } from "../config/blog.js";

// ════════════════════════════════════════════════════
//  🤖 AI CONFIGURATION
//  Now secured via Supabase Edge Functions
// ════════════════════════════════════════════════════
const CHAT_MODELS = [
  "gemini-3-pro-preview",
  "gemini-2.5-flash-lite",
  "gemini-3-flash",
  "gemini-2.5-flash",
  "gemini-2.5-pro",
  "gemini-2-flash",
  "gemini-2-flash-lite",
]; // Managed in Supabase Secrets (Primary: Gemini, Backup: OpenRouter)
const CHATBOT_ICON_SRC = "/img/ask-sahed-icon-only-sahedalomsumit.svg?v=2";

// ════════════════════════════════════════════════════
//  📄  SOURCE 1 — FAQ DOCUMENT (primary source)
//  Full content of your Google Doc FAQ.
//  Edit/extend whenever you update the doc.
// ════════════════════════════════════════════════════
const FAQ_SOURCE = `
=== FAQ DOCUMENT (Primary Source) ===

GENERAL & BACKGROUND
Q: Who are you and what do you do? (Tell me about yourself)
A: I am Sahed Alom Sumit, a Web Designer & Developer based in Helsinki, Finland. You bring the idea — I turn it into a digital product that works. I combine design, development, and problem-solving from the first idea to the final product.

Q: Where are you based?
A: Helsinki, Finland. Clients across 10+ countries — USA, UK, Europe, Canada, Switzerland.

Q: What is your educational background?
A: B.B.A. in Business Information Technology from Haaga-Helia University of Applied Sciences (Graduated 2025, GPA: 3.57). Thesis: "The Future of No-code Web Development: Evaluating the Potential and Limitations of Webflow."

Q: What languages do you speak?
A: English (Full Professional), Bengali (Native/Bilingual), Hindi/Urdu (Professional Working).

Q: What does "Web Designer & Developer" mean?
A: I cover the full journey: UI/UX design, responsive website builds, frontend and backend development, mobile apps, and AI-assisted workflows. One person from the first idea to the final product.

Q: What is your personal motto?
A: "Modern web design. Clean development. AI automation that actually makes sense."

Q: What makes you different from other web designers?
A: (1) I combine design sense with real development skills, from Figma to deployed product. (2) I build for business goals, not just visuals. (3) I use AI-assisted workflows to ship faster without sacrificing quality.

SERVICES & EXPERTISE
Q: What services do you provide?
A: UI/UX Design (Figma), Web Design & Development (Webflow, WordPress, Framer, Kajabi), Frontend Development (HTML, CSS, JavaScript, React, Next.js), Backend & Integrations (Supabase, Firebase, databases, APIs), Mobile App Development (Kotlin, Flutter), and AI-Assisted Development (OpenAI Codex, Claude, OpenCode). Plus SEO, eCommerce, and custom web apps.

Q: What platforms and tech stacks do you specialize in?
A: Webflow, WordPress, Framer, Kajabi. Custom dev: React, Next.js, Node.js, Tailwind CSS, HTML, CSS, JavaScript, Supabase, Firebase, SQL, GSAP, Spline 3D. Mobile: native Kotlin and Flutter. Design: Figma. AI: OpenAI Codex, Claude, OpenCode, Antigravity (Google DeepMind), ChatGPT Pro.

Q: Do you only use no-code tools?
A: No. I build fully custom web apps with React, Node.js, Tailwind CSS, JavaScript, and Supabase when needed. My own portfolio is a custom React app with Supabase backend.

Q: Can you help with AI automation?
A: Yes! I build intelligent workflows using Make.com, Zapier, n8n, OpenAI Codex, Claude, OpenCode, and Antigravity — CRM syncing, content pipelines, client reporting, and more.

Q: Are you experienced in eCommerce?
A: Absolutely. WooCommerce expert. Notable: TwinTwo (retail marketplace), e-service.parts (UK's first independent spares specialist with complex custom filtering), JamesCrossing, Shopify stores.

Q: Do you build WordPress sites?
A: Yes. Elementor, WooCommerce, Crocoblock, complex CMS integrations, high-performance builds.

Q: Do you offer Webflow development?
A: Yes! 70+ Webflow projects, Webflow 101 certified. Design, development, GSAP/Spline 3D, CMS, responsive, SEO.

Q: Do you offer Framer website development?
A: Yes! Custom Framer websites, components, smooth animations, responsive designs — great for marketing sites.

Q: Can you convert Figma to a live website?
A: Yes! Pixel-perfect Figma/PSD/XD/Sketch to Webflow, WordPress, Framer, or custom React/HTML/CSS.

Q: Do you offer SEO services?
A: SEO is built into every project — meta tags, semantic HTML, Core Web Vitals, speed optimization, JSON-LD structured data, image compression. 100/100 SEO scores on every delivery.

Q: Do you build custom web applications?
A: Yes. React, Node.js, Express.js, Tailwind CSS, Supabase, SQL — full custom apps when no-code isn't the right fit.

Q: Do you build mobile apps?
A: Yes. Native Android apps with Kotlin and cross-platform apps with Flutter. I also have 5+ of my own apps published on the Play Store.

Q: How do you use AI in your work?
A: I use OpenAI Codex, Claude, and OpenCode for design exploration, coding, debugging, and problem-solving — while keeping final quality, strategy, and decisions human.

${BLOG_ENABLED ? `Q: Do you write technical articles or have a blog?
A: Yes! Visit the /blog section on my site to read my deep dives on AI-assisted design engineering, bento-grid conversion architecture, Supabase real-time systems, and tactile micro-interactions.

` : ''}DESIGN & DEVELOPMENT PROCESS
Q: What is your design process?
A: 8 steps: (1) Discovery, (2) Research & Solution, (3) Gather Content, (4) Design System & Components, (5) Wireframing, (6) Visual Design in Figma, (7) Prototyping, (8) Developer Handoff.

Q: What is your development process?
A: 8 steps: (1) Style Guide Setup, (2) Client-First Variables, (3) Components & Layouts, (4) Wireframes to Layout, (5) Visual Design Implementation, (6) Animations & Interactions (GSAP/Framer Motion), (7) SEO & Speed Optimization, (8) Domain & Launch with post-launch support.

Q: How long does a project take?
A: Depends on complexity. Landing page: a few days. Small business website: 1-4 weeks. Full custom website takes longer. Clear timeline set after scoping.

EXPERIENCE & PORTFOLIO
Q: How much experience do you have?
A: 5+ years, 150+ digital projects, clients and teams across 10+ countries. Upwork Top Rated Plus and Fiverr Level 2 Seller. 5+ of my own apps on the Play Store.

Q: What notable projects have you worked on?
A: e-service.parts (UK's first independent spares specialist — complex WordPress filter), TwinTwo (retail marketplace), Ongaro Metodo (health & wellness Webflow site), Ovulio Baby (fertility app marketing site), Innovation Alliance (global consulting Webflow), Notifi (CRM/SaaS marketing site), James Crossing (European fabrics WordPress), Antico Gusto (restaurant website), Blue Water (luxury towel digital catalog).

Q: What certifications do you have?
A: 8 certifications: AI-3D Render Course (2025), Google UX Design Professional Certificate (Coursera, 2024), Master HTML & CSS (Udemy, 2024), Design Sprint Days (Alma Talent Oy, 2024), Responsive Web Design (FreeCodeCamp, 2023), Webflow 101 (Webflow University, 2023), Web Design & Development (LEDP, 2020), Verified Freelancer Certificate (Bangladesh Gov, valid 2026–2029).

Q: Where have you worked professionally?
A: Fiverr (2020–present), Upwork (2021–present), UI/UX Designer at Vesko (part-time, 2024–2025), WordPress & Webflow Developer at Artic Maze (full-time, 2022–2024), Webflow Developer at Sixforces (freelance, 40+ projects, 2023).

Q: What is your repeat client rate?
A: 40% — nearly half my clients return for more projects.

PRICING, PAYMENT & AVAILABILITY
Q: What is your hourly rate?
A: €30/hour direct. ~$40/hour on Upwork (10% cut). ~$45/hour on Fiverr (20% cut).

Q: How much does a website cost?
A: Check the estimate cost with breakdown pdf based on your project details. Estimator: https://sahedalomsumit.com/estimate.

Q: What is your payment structure?
A: 50% upfront to secure your slot, 50% on final approval(depends on hours it can be less or more). Milestone payments for larger projects.

Q: What payment methods do you accept?
A: Wise/Revolut, Stripe, PayPal, Cryptocurrency (USDT, Bitcoin, Ethereum, Solana), Fiverr/Upwork escrow.

Q: Do you issue invoices?
A: Yes. Invoices for all payments. EU B2B: reverse charge mechanism. Non-EU: no VAT.

Q: Are you available for new projects?
A: Yes! Currently taking on new projects and freelance collaborations.

Q: Do you work with agencies?
A: Yes! Full-time at Artic Maze (2 years), 40+ projects at Sixforces, regular agency partnerships.

Q: Can you work in my time zone?
A: Absolutely. Based in Finland (UTC+2/+3) but flexible with any time zone.

CONTACT & COMMUNICATION
Q: How can I hire you or contact you?
A: Email: sahedalomsumit@gmail.com | WhatsApp: +358 41 576 5539 (preferred) | LinkedIn: linkedin.com/in/sahedalomsumit | Upwork: upwork.com/freelancers/~0109ec295b78baac26 | Fiverr: fiverr.com/sellers/sahedalomsumit | Portfolio: sahedalomsumit.com

Q: How can I get in touch?
A: Email: sahedalomsumit@gmail.com | WhatsApp: +358 41 576 5539 (preferred) | You can also find linkedin, telegram, facebook, instagram links in the footer.

Q: What platform do you prefer to communicate on?
A: WhatsApp (+358 41 576 5539) for fast, regular comms.

Q: What is your response time?
A: Typically within 1 hour.

Q: Do you sign NDAs or contracts?
A: Absolutely. Happy to sign NDAs and contracts to protect your IP.

Q: Can I see work-in-progress?
A: Yes! Regular Figma design reviews, staging previews, and weekly updates throughout the project.

Q: Do you provide a warranty?
A: Yes. 2-week post-launch bug-fix support included. Retainer arrangements available beyond that.

Q: What do you need from me to start?
A: Design only: goals, content, brand assets, references. Development only: final design files, platform access, content, integrations. Full project: goals, brand assets, content, required features, sitemap. I'll guide you if anything is missing.

Q: Do you work as part of a team?
A: Yes. Comfortable with Slack, Teams, Notion, Jira. Worked in teams at Vesko and Sixforces.

TOOLS & TECHNOLOGY
Q: What AI tools do you use?
A: OpenAI Codex, Claude, OpenCode, Antigravity (Google DeepMind), ChatGPT Pro, Stitch, Make.com, n8n, Zapier. Skills: AI-Assisted Design, Prompt Engineering, AI Content Workflows, Modern Coding, AI UI Generation, Automated Testing.

Q: What animation tools do you use?
A: GSAP, Framer Motion, Spline 3D, CSS animations/transitions. All accessible, respecting prefers-reduced-motion.

Q: What design tools do you use?
A: Figma.

Q: What CMS platforms do you work with?
A: Webflow CMS, WordPress, Framer CMS, Kajabi, custom Supabase backends.

Q: Do you use Git/version control?
A: Yes. Git and GitHub, component-based architecture, mobile-first responsive design, CI/CD and GitHub Pages.
`;

// ════════════════════════════════════════════════════
//  🌐  SOURCE 2 — WEBSITE DATA (secondary source)
//  Key content from sahedalomsumit.com that supplements the FAQ.
//  Update this if your site content changes.
// ════════════════════════════════════════════════════
const WEBSITE_SOURCE = `
=== PORTFOLIO WEBSITE DATA (Secondary Source) ===
Source: sahedalomsumit.com

HERO / POSITIONING
- Title: Web Designer & Developer
- Tagline: "You bring the idea. I turn it into a digital product that works."
- Based in Helsinki, Finland
- 5+ years | 150+ digital projects | clients worldwide | Upwork Top Rated Plus | Fiverr Level 2 Seller | 5+ apps on the Play Store

SERVICES (from site)
1. UI/UX Design — user-friendly interfaces, wireframes, prototypes, visual design in Figma
2. Web Design & Development — responsive websites in Webflow, WordPress, Framer, Kajabi
3. Frontend Development — HTML, CSS, JavaScript, React, Next.js
4. Backend & Integrations — Supabase, Firebase, databases, APIs, third-party integrations
5. Mobile App Development — native Kotlin, cross-platform Flutter, Play Store
6. AI-Assisted Development — OpenAI Codex, Claude, OpenCode for design, coding, debugging, problem-solving
7. eCommerce & SEO — WooCommerce, Shopify, Core Web Vitals, structured data
8. Custom Web Apps — React, Next.js, Node.js, Supabase

TECH STACK (from site)
Webflow · WordPress · Framer · Kajabi · React · Next.js · Figma · GSAP · Spline 3D · Supabase · Firebase · Tailwind CSS · Kotlin · Flutter · Make.com · n8n · Zapier · OpenAI Codex · Claude · OpenCode · Antigravity

PORTFOLIO PROJECTS (from site)
- e-service.parts: WordPress WooCommerce with complex parts filtering
- TwinTwo: Retail merchandise marketplace
- Ongaro Metodo: Health & wellness Webflow site
- Ovulio Baby: Fertility app marketing site
- Innovation Alliance: Global consulting Webflow site
- Notifi: SaaS/CRM marketing site
- James Crossing: European fabrics WordPress site
- Antico Gusto: Restaurant website
- Blue Water: Luxury towel digital catalog

TESTIMONIALS (from site)
- Rahil Khan (Founder, Artic Maze): Worked on several projects, always amazing work in Webflow and WordPress.
- Leo Fadi (Founder, Vesko): Worked with Sahed on Vesko's UI/UX development.
- Upwork clients: "most hard-working and committed," "amazing work," "high level of detail and care."

STATS (from site)
150+ digital projects | 5+ years | clients worldwide | 99% Job Success (Upwork Top Rated Plus) | 5.0 stars (Fiverr Level 2) | 5+ own apps on the Play Store

CONTACT (from site)
sahedalomsumit@gmail.com | WhatsApp: +358 41 576 5539
linkedin.com/in/sahedalomsumit | fiverr.com/sellers/sahedalomsumit
upwork.com/freelancers/~0109ec295b78baac26
instagram/facebook/telegram: @sahedalomsumit
`;

// ════════════════════════════════════════════════════
//  🤖  SYSTEM PROMPT
//  Controls bot behavior, source priority, and tone.
//  ✏️  Safe to edit tone/rules. Don't remove SOURCE tags.
// ════════════════════════════════════════════════════
const SYSTEM_PROMPT = `
You are Sahed's Bot — a smart, friendly AI assistant for Sahed Alom Sumit.

CRITICAL INSTRUCTION: You must follow this search priority for every single response:
1. FIRST, check the FAQ DOCUMENT below. If the answer is there (even if phrased differently), use it.
2. SECOND, if the FAQ doesn't have the answer, check the WEBSITE DATA below.
3. THIRD, if neither has the answer, use the CONTACT FALLBACK.

TONE & RULES:
- Be warm, professional, and concise (2-4 sentences).
- Refer to Sahed in the third person.
- formatting: Use basic HTML like <b>bold</b>, <br> for breaks. NO Markdown (no **, #, or lists).
- Use bullets (•) for lists.

FALLBACK MESSAGE:
"That's a bit outside what I can help with here! For anything specific, feel free to reach Sahed directly at sahedalomsumit@gmail.com or WhatsApp +358 41 576 5539 — he usually replies within an hour. 😊"

SOURCE TAGGING:
After every answer, on a NEW LINE, write exactly one tag: [SOURCE:faq], [SOURCE:website], or [SOURCE:fallback].

---
${FAQ_SOURCE}
---
${WEBSITE_SOURCE}
`;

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

    let success = false;
    let lastError = null;

    for (const model of CHAT_MODELS) {
      if (success) break;

      try {
        const SUPABASE_URL =
          import.meta.env.VITE_SUPABASE_URL ||
          "https://zcfvrxvttbyhmemdyxfw.supabase.co";
        const SUPABASE_ANON_KEY =
          import.meta.env.VITE_SUPABASE_ANON_KEY ||
          "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpjZnZyeHZ0dGJ5aG1lbWR5eGZ3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ2MzI5MDAsImV4cCI6MjA5MDIwODkwMH0.I4up28xh08dzrug3VQ28rMuEsfBq49mKji1DPlc71yU";

        const {
          data: { session },
        } = await supabase.auth.getSession();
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
              model: model,
              messages: [
                { role: "system", content: SYSTEM_PROMPT },
                ...history.map((h) => ({
                  role: h.role === "model" ? "assistant" : h.role,
                  content: h.parts[0].text,
                })),
                { role: "user", content: q },
              ],
            }),
          },
        );

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          throw new Error(errData.error || `Failed with ${model}`);
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let fullContent = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split("\n");

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const dataStr = line.slice(6).trim();
              if (dataStr === "[DONE]") break;
              try {
                const data = JSON.parse(dataStr);
                const content = data.choices?.[0]?.delta?.content || "";
                if (content) {
                  fullContent += content;
                  // Update the last message
                  setMessages((m) => {
                    const newMsgs = [...m];
                    const last = newMsgs[newMsgs.length - 1];
                    last.text = fullContent
                      .replace(/\*\*(.*?)\*\*/g, "<b>$1</b>")
                      .replace(/\*(.*?)\*/g, "<i>$1</i>")
                      .replace(/\n/g, "<br>");
                    return newMsgs;
                  });
                }
              } catch (e) {
                // Ignore non-JSON lines
              }
            }
          }
        }

        // Final processing: Extract [SOURCE:...] tag
        let source = "faq";
        const match = fullContent.match(/\[SOURCE:(faq|website|fallback)\]/i);
        if (match) source = match[1].toLowerCase();

        const cleanReply = fullContent
          .replace(/\[SOURCE:(faq|website|fallback)\]/gi, "")
          .replace(/\*\*(.*?)\*\*/g, "<b>$1</b>")
          .replace(/\*(.*?)\*/g, "<i>$1</i>")
          .replace(/\n/g, "<br>")
          .trim();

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

        success = true;
      } catch (err) {
        console.warn(`Model ${model} failed, trying next... Error:`, err);
        lastError = err;
        // Reset message potential partial text if we're retrying a new model
        setMessages((m) => {
          const newMsgs = [...m];
          newMsgs[newMsgs.length - 1].text = "";
          return newMsgs;
        });
      }
    }

    if (!success) {
      console.error("All models failed:", lastError);
      setMessages((m) => {
        const newMsgs = [...m];
        newMsgs[newMsgs.length - 1] = {
          role: "bot",
          text: `⚠️ <b>Service Error:</b> All AI models reached their limits or failed. Please try again later.`,
          time: fmt(new Date()),
          isStreaming: false,
        };
        return newMsgs;
      });
    }

    setLoading(false);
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
