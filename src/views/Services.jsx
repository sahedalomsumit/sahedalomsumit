'use client';

import Link from 'next/link'
import RevealOnScroll from '../components/RevealOnScroll'
import ContactSection from '../components/ContactSection'
import { useSEO } from '../hooks/useSEO'
import TechIcon from '../components/TechIcon'

const categories = [
  {
    num: '01',
    slug: 'ui-ux-design',
    label: 'Human-Centered Experience',
    title: 'UI/UX Design',
    tagline: 'Creating user-friendly interfaces, wireframes, prototypes, and visual designs using Figma.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="w-7 h-7" stroke="currentColor" strokeWidth="1.5">
        <rect x="3" y="3" width="8" height="8" rx="2" />
        <rect x="13" y="3" width="8" height="8" rx="4" />
        <rect x="3" y="13" width="8" height="8" rx="4" />
        <circle cx="17" cy="17" r="4" />
      </svg>
    ),
    badge: 'Google UX Certified',
    badgeColor: 'text-violet-400 border-violet-500/20 bg-violet-500/10',
    accentColor: 'text-violet-400',
    subServices: [
      { name: 'Interface Design', tech: 'figma' },
      { name: 'Wireframes', tech: 'figma' },
      { name: 'Prototypes', tech: 'figma' },
      { name: 'Design Systems', tech: 'figma' }
    ]
  },
  {
    num: '02',
    slug: 'low-no-code-development',
    label: 'Responsive Website Builds',
    title: 'Web Design & Development',
    tagline: 'Designing and building responsive websites using Webflow, WordPress, Framer, and Kajabi.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="w-7 h-7" stroke="currentColor" strokeWidth="1.5">
        <rect x="2" y="3" width="20" height="14" rx="2" />
        <path d="M8 21h8M12 17v4" />
      </svg>
    ),
    badge: 'Certified Webflow',
    badgeColor: 'text-violet-400 border-violet-500/20 bg-violet-500/10',
    accentColor: 'text-violet-400',
    subServices: [
      { name: 'WordPress', tech: 'wordpress' },
      { name: 'Webflow', tech: 'webflow' },
      { name: 'Framer', tech: 'framer' },
      { name: 'Kajabi', tech: 'kajabi' }
    ]
  },
  {
    num: '03',
    slug: 'full-stack-development',
    label: 'Interactive Interfaces',
    title: 'Frontend Development',
    tagline: 'Developing interactive web interfaces using HTML, CSS, JavaScript, React, and Next.js.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="w-7 h-7" stroke="currentColor" strokeWidth="1.5">
        <path d="M16 18l6-6-6-6" />
        <path d="M8 6l-6 6 6 6" />
      </svg>
    ),
    badge: 'High Performance',
    badgeColor: 'text-emerald-400 border-emerald-500/20 bg-emerald-500/10',
    accentColor: 'text-emerald-400',
    subServices: [
      { name: 'HTML & CSS', tech: 'html' },
      { name: 'JavaScript', tech: 'javascript' },
      { name: 'React', tech: 'react' },
      { name: 'Next.js', tech: 'nextjs' }
    ]
  },
  {
    num: '04',
    slug: 'full-stack-development',
    label: 'Data, APIs & Integrations',
    title: 'Backend & Integrations',
    tagline: 'Working with Supabase, Firebase, databases, APIs, and third-party integrations to build dynamic web applications.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="w-7 h-7" stroke="currentColor" strokeWidth="1.5">
        <ellipse cx="12" cy="5" rx="9" ry="3" />
        <path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5" />
        <path d="M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3" />
      </svg>
    ),
    badge: 'Secure & Scalable',
    badgeColor: 'text-emerald-400 border-emerald-500/20 bg-emerald-500/10',
    accentColor: 'text-emerald-400',
    subServices: [
      { name: 'Supabase', tech: 'supabase' },
      { name: 'Firebase', tech: 'firebase' },
      { name: 'Databases', tech: 'postgresql' },
      { name: 'REST APIs', tech: 'api' }
    ]
  },
  {
    num: '05',
    slug: 'app-development',
    label: 'Android & Cross-Platform',
    title: 'Mobile App Development',
    tagline: 'Developing Android applications using native Kotlin and cross-platform mobile apps using Flutter.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="w-7 h-7" stroke="currentColor" strokeWidth="1.5">
        <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
        <line x1="12" y1="18" x2="12.01" y2="18" />
      </svg>
    ),
    badge: 'Kotlin & Flutter',
    badgeColor: 'text-emerald-400 border-emerald-500/20 bg-emerald-500/10',
    accentColor: 'text-emerald-400',
    subServices: [
      { name: 'Kotlin', tech: 'kotlin' },
      { name: 'Flutter', tech: 'flutter' },
      { name: 'Android', tech: 'android' },
      { name: 'Play Store', tech: 'playstore' }
    ]
  },
  {
    num: '06',
    slug: 'full-stack-development',
    label: 'Faster, Smarter Delivery',
    title: 'AI-Assisted Development',
    tagline: 'Using OpenAI Codex, Claude, and OpenCode to assist with designing, coding, debugging, and problem-solving.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="w-7 h-7" stroke="currentColor" strokeWidth="1.5">
        <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z" />
        <path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z" />
      </svg>
    ),
    badge: 'AI Workflows',
    badgeColor: 'text-violet-400 border-violet-500/20 bg-violet-500/10',
    accentColor: 'text-violet-400',
    subServices: [
      { name: 'OpenAI Codex', tech: 'openaicodex' },
      { name: 'Claude', tech: 'claude' },
      { name: 'OpenCode', tech: 'opencode' },
      { name: 'AI Workflows', tech: 'aiworkflows' }
    ]
  }
]

const stats = [
  { value: '150+', label: 'Projects Delivered', sub: 'Worldwide' },
  { value: '5+ Yrs', label: 'Hands-on Experience', sub: 'Design & Code' },
  { value: '99%', label: 'Job Success', sub: 'Upwork Top Rated Plus' },
  { value: 'Level 2', label: 'Fiverr Seller', sub: '5.0★ Rated' },
]

export default function Services() {
  useSEO({
    title: 'Web Design & Development Services',
    description: `Web design and development services by Sahed Alom Sumit: UI/UX design, responsive websites in Webflow, WordPress, Framer and Kajabi, frontend and backend development, mobile apps, and AI-assisted workflows.`,
    canonical: '/services',
  })

  return (
    <>
      {/* Header */}
      <section className="py-20 sm:py-24 px-4 max-w-7xl mx-auto">
        <RevealOnScroll className="site-page-intro-divider">
          <header className="mb-14">
            <nav aria-label="breadcrumb" className="text-xs tracking-wider mb-6 flex items-center gap-2" style={{ color: 'var(--text-dim)' }}>
              <Link href="/" className="hover:text-violet-400 transition-colors">Home</Link>
              <span>/</span>
              <span style={{ color: 'var(--text-main)' }} className="font-semibold">Services</span>
            </nav>

            <span className="pill-badge text-emerald-400 border-emerald-500/20 bg-emerald-500/10 mb-4 inline-flex">
              Capabilities & Offerings
            </span>

            <h1 className="text-4xl sm:text-6xl md:text-7xl font-heading font-extrabold tracking-tight uppercase leading-none mb-6"
                style={{ color: 'var(--text-main)' }}>
              What I <br />
              <span className="bg-gradient-to-r from-violet-400 via-purple-300 to-indigo-400 bg-clip-text text-transparent">
                Design & Build
              </span>
            </h1>

            <p className="mt-4 text-base sm:text-lg max-w-3xl font-light leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              You bring the idea. I turn it into a digital product that works. From UI/UX design in Figma to responsive websites, dynamic web applications, and mobile experiences — I combine design, development, and problem-solving to take projects from the first idea to the final product.
            </p>
          </header>
        </RevealOnScroll>

        {/* Stats Row */}
        <RevealOnScroll>
          <div className="bento-card p-6 sm:p-8 mb-16 grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((s) => (
              <div key={s.label} className="text-center group">
                <div className="text-3xl sm:text-4xl font-heading font-black tracking-tight group-hover:text-violet-400 transition-colors"
                     style={{ color: 'var(--text-main)' }}>
                  {s.value}
                </div>
                <div className="text-xs font-semibold mt-1" style={{ color: 'var(--text-main)' }}>
                  {s.label}
                </div>
                <div className="text-[10px] mt-0.5" style={{ color: 'var(--text-dim)' }}>
                  {s.sub}
                </div>
              </div>
            ))}
          </div>
        </RevealOnScroll>

        {/* Service Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {categories.map((c, i) => (
            <RevealOnScroll key={c.num} delay={i * 0.08}>
              <Link 
                href={`/services/${c.slug}`}
                className="bento-card p-6 sm:p-10 flex flex-col justify-between group h-full cursor-pointer transition-all hover:-translate-y-1"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="p-3 rounded-2xl border bg-white/[0.04] text-violet-400 group-hover:scale-105 transition-transform"
                         style={{ borderColor: 'var(--border)' }}>
                      {c.icon}
                    </div>
                    <span className={`pill-badge ${c.badgeColor}`}>
                      {c.badge}
                    </span>
                  </div>

                  <div className="text-xs font-mono uppercase tracking-wider text-violet-400 mb-2">
                    {c.num} // {c.label}
                  </div>

                  <h3 className="text-2xl sm:text-3xl font-heading font-bold mb-3 tracking-tight group-hover:text-violet-400 transition-colors"
                      style={{ color: 'var(--text-main)' }}>
                    {c.title}
                  </h3>

                  <p className="text-sm leading-relaxed mb-6 font-light" style={{ color: 'var(--text-muted)' }}>
                    {c.tagline}
                  </p>
                  
                  {/* Sub-services */}
                  <div className="space-y-2 mb-8">
                    {c.subServices.map((sub, sIdx) => (
                      <div 
                        key={sIdx}
                        className="flex items-center justify-between p-3.5 rounded-xl border transition-all"
                        style={{
                          backgroundColor: 'var(--card-bg)',
                          borderColor: 'var(--border)',
                        }}
                      >
                        <div className="flex items-center gap-3">
                          <TechIcon name={sub.tech || 'react'} className="w-4 h-4 opacity-75 text-violet-400" />
                          <span className="text-xs font-medium" style={{ color: 'var(--text-main)' }}>
                            {sub.name}
                          </span>
                        </div>
                        <span className="text-xs text-gray-500 group-hover:translate-x-1 group-hover:text-violet-400 transition-all">
                          →
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t flex items-center justify-between text-xs font-semibold uppercase tracking-wider"
                     style={{ borderColor: 'var(--border)', color: 'var(--accent-light)' }}>
                  <span>Explore Service Hub</span>
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                </div>
              </Link>
            </RevealOnScroll>
          ))}
        </div>
      </section>

      {/* 4-Step Process Section */}
      <section className="py-24 px-4" style={{ backgroundColor: 'var(--topbar-bg)' }}>
        <div className="max-w-7xl mx-auto">
          <RevealOnScroll>
            <div className="text-center max-w-2xl mx-auto mb-16">
              <span className="pill-badge text-emerald-400 border-emerald-500/20 bg-emerald-500/10 mb-3">
                Proven Methodology
              </span>
              <h2 className="text-3xl sm:text-5xl font-heading font-extrabold tracking-tight uppercase"
                  style={{ color: 'var(--text-main)' }}>
                How We Bring Ideas To Life
              </h2>
            </div>
          </RevealOnScroll>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { step: '01', title: 'Discovery & Vision', desc: 'We align on business goals, target user personas, and clear deliverables before writing a single line of code.' },
              { step: '02', title: 'Wireframes & UI System', desc: 'Figma mockups, interactive component systems, and design tokens crafted for visual impact and usability.' },
              { step: '03', title: 'Clean Development', desc: 'Production-ready code — whether Webflow, React, Next.js, or Supabase. Built for performance and sub-second load times.' },
              { step: '04', title: 'Quality Assurance & Launch', desc: 'Comprehensive cross-device QA, Core Web Vitals optimization, analytics setup, and smooth deployment.' },
            ].map((item, i) => (
              <RevealOnScroll key={item.step} delay={i * 0.08}>
                <div className="bento-card p-8 h-full flex flex-col justify-between">
                  <div>
                    <div className="font-heading text-4xl sm:text-5xl font-black mb-6 text-violet-400/40">
                      {item.step}
                    </div>
                    <h3 className="text-lg font-bold mb-3 uppercase tracking-tight" style={{ color: 'var(--text-main)' }}>
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm leading-relaxed font-light" style={{ color: 'var(--text-muted)' }}>
                      {item.desc}
                    </p>
                  </div>
                </div>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      <RevealOnScroll>
        <ContactSection />
      </RevealOnScroll>
    </>
  )
}
