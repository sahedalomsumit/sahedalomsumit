'use client';

import { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import RevealOnScroll from '../components/RevealOnScroll'
import ProjectCard from '../components/ProjectCard'
import ContactSection from '../components/ContactSection'
import { fetchProjects } from '../lib/supabase'
import { useSEO } from '../hooks/useSEO'
import TechIcon from '../components/TechIcon'
import HubNavigation from '../components/HubNavigation'

export default function LowNoCodeDevelopment() {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)

  useSEO({
    title: 'Low/No-Code Web Development',
    description: `Here's an industry secret: most websites don't need custom code. They need the right platform, the right structure, and someone who knows how to push those tools to their limit. Whether it's a complex CMS in Webflow, a scalable store in Shopify, or a custom business site in WordPress — I use the best no-code tools to ship faster without compromising on quality or performance.`,
    canonical: '/services/low-no-code-development',
  })

  useEffect(() => {
    async function loadProjects() {
      const data = await fetchProjects()
      if (data) setProjects(data)
      setLoading(false)
    }
    loadProjects()
  }, [])

  const tags = ["WordPress", "Webflow", "Framer", "Kajabi", "Shopify", "Web Development"]

  const filteredProjects = useMemo(() => {
    return projects.filter(p => p.tags && p.tags.some(tag => tags.includes(tag)))
  }, [projects, tags])

  const [activeTab, setActiveTab] = useState('wordpress')

  const tabContent = {
    wordpress: {
      title: 'WordPress',
      label: 'WP_Module',
      desc: 'Building something powerful without reinventing the wheel. WordPress is the backbone of the web for a reason. I build custom WP sites that are fast, secure, and easy for you to manage.',
      deliverables: 'Custom Themes, Plugin Integration, WooCommerce, Speed Optimization, Security Tuning, Multi-lingual setup',
      stack: 'PHP, WordPress, Elementor/Divi, MySQL, REST API'
    },
    webflow: {
      title: 'Webflow',
      label: 'Webflow_Module',
      desc: 'Design-first development. I take your Figma designs and turn them into pixel-perfect, responsive Webflow sites with complex animations and clean CMS structures.',
      deliverables: 'Figma to Webflow, CMS Architecture, Interactions & Animations, E-commerce, Custom Code Integrations',
      stack: 'Webflow, Javascript, CSS, Webflow CMS, Logic'
    },
    framer: {
      title: 'Framer',
      label: 'Framer_Module',
      desc: 'High-velocity visual web development with award-winning animations. Framer allows shipping interactive, high-converting marketing sites with lightning speed and built-in CMS capabilities.',
      deliverables: 'Figma to Framer, Interactive Micro-animations, CMS Setup, Custom React Components in Framer, Responsive Breakpoints, SEO Setup',
      stack: 'Framer, React, Framer Motion, CSS, Framer CMS',
      link: '/services/framer'
    },
    kajabi: {
      title: 'Kajabi',
      label: 'Kajabi_Module',
      desc: 'Turn knowledge into scalable revenue. I architect and design high-converting Kajabi portals, course websites, landing pages, and email sales funnels that scale memberships effortlessly.',
      deliverables: 'Custom Kajabi Theme Design, Course & Membership Portal Architecture, Checkout & Funnel Optimization, Email Automations, Community Integration',
      stack: 'Kajabi, Liquid, Custom CSS, Stripe Integration, Zapier',
      link: '/services/kajabi'
    },
    shopify: {
      title: 'Shopify',
      label: 'Shopify_Module',
      desc: 'Stores that sell. I build custom Shopify themes and apps that provide a seamless shopping experience and convert visitors into customers.',
      deliverables: 'Custom Themes, App Integration, Inventory Management, Payment Gateways, E-commerce SEO',
      stack: 'Liquid, Shopify API, Javascript, CSS'
    }
  }

  return (
    <>
      <section className="pt-32 pb-20 px-4 max-w-7xl mx-auto">
        <RevealOnScroll className="site-page-intro-divider">
          <header className="mb-20">
            <nav aria-label="breadcrumb" className="text-[10px] font-mono uppercase tracking-widest text-gray-500 mb-8 flex flex-wrap items-center gap-2">
              <Link href="/" className="hover:text-violet-500 transition">Home</Link>
              <span>/</span>
              <Link href="/services" className="hover:text-violet-500 transition">Services</Link>
              <span>/</span>
              <span className="text-white">Low/No-Code Web Development</span>
            </nav>
            <div className="font-mono text-violet-500 text-xs tracking-[0.4em] font-bold uppercase mb-6">Service_Hub</div>
            <h1 className="text-5xl md:text-8xl font-black tracking-tighter text-white uppercase leading-none mb-8 italic">
              Low/No-Code <br />Solutions
            </h1>
            <p className="text-gray-400 text-lg md:text-xl max-w-3xl font-light leading-relaxed border-l-2 border-violet-500/30 pl-6">
              Building something powerful without reinventing the wheel. Whether it's a complex CMS in Webflow, a scalable store in Shopify, or a custom business site in WordPress — I use the best no-code tools to ship faster without compromising on quality or performance.
            </p>
          </header>
        </RevealOnScroll>

        {/* Tab Navigation */}
        <RevealOnScroll delay={0.1}>
          <div className="mb-24">
            <div className="font-mono text-violet-500 text-[10px] uppercase tracking-widest mb-10 border-b border-white/5 pb-4">/ Sub_Services_Architecture</div>
            
            <div className="overflow-x-auto no-scrollbar pb-4 -mx-4 px-4 mb-12">
              <div className="flex flex-nowrap md:flex-wrap gap-2 min-w-max md:min-w-0">
                {Object.entries(tabContent).map(([id, content]) => (
                  <button
                    key={id}
                    onClick={() => setActiveTab(id)}
                    aria-pressed={activeTab === id}
                    className={`site-tab-control px-6 py-3 rounded-full font-mono text-[10px] uppercase tracking-widest transition-all whitespace-nowrap ${
                      activeTab === id 
                      ? 'bg-violet-500 text-black font-black' 
                      : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {content.title}
                  </button>
                ))}
              </div>
            </div>

            {/* Tab Content */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              <div className="lg:col-span-7">
                <div className="font-mono text-violet-500 text-[10px] uppercase tracking-widest mb-4">/ {tabContent[activeTab].label}</div>
                <h2 className="text-3xl md:text-5xl font-black text-white tracking-tighter uppercase mb-6 italic">{tabContent[activeTab].title}</h2>
                <p className="text-gray-400 text-lg font-light leading-relaxed mb-8">
                  {tabContent[activeTab].desc}
                </p>
                {tabContent[activeTab].link && (
                  <div className="mb-8">
                    <Link
                      href={tabContent[activeTab].link}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-mono text-xs uppercase tracking-wider bg-violet-500/10 text-violet-400 border border-violet-500/20 hover:bg-violet-500 hover:text-black font-semibold transition-all group"
                    >
                      <span>Explore Dedicated {tabContent[activeTab].title} Page</span>
                      <span className="group-hover:translate-x-1 transition-transform">→</span>
                    </Link>
                  </div>
                )}
              </div>
              
              <div className="lg:col-span-5 space-y-6">
                <div className="bento-card p-8 border-violet-500/20 bg-violet-500/5">
                  <h3 className="font-mono text-[10px] text-violet-500 uppercase tracking-widest mb-4">/ Deliverables</h3>
                  <p className="text-gray-300 leading-relaxed text-sm font-light">
                    {tabContent[activeTab].deliverables}
                  </p>
                </div>
                <div className="bento-card p-8 border-white/5">
                  <h3 className="font-mono text-[10px] text-violet-500 uppercase tracking-widest mb-4">/ Tech_Stack</h3>
                  <div className="flex flex-wrap gap-2">
                    {tabContent[activeTab].stack.split(', ').map((tech) => (
                      <div key={tech} className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/5 hover:border-violet-500/30 transition-all group/tech">
                        <TechIcon name={tech} className="w-3.5 h-3.5 text-violet-500/50 group-hover/tech:text-violet-500 transition-colors" />
                        <span className="text-gray-300 text-xs font-light group-hover/tech:text-white transition-colors">{tech}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </RevealOnScroll>

        <RevealOnScroll delay={0.2}>
          <div className="mb-20">
            <div className="flex items-center justify-between mb-10 border-b border-white/5 pb-6">
              <h2 className="text-2xl font-bold tracking-tighter text-white uppercase">Featured_Builds</h2>
              <Link href="/work" className="font-mono text-[10px] text-violet-500 uppercase tracking-widest hover:text-violet-400 transition-colors">View_All_Work →</Link>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 mb-16">
              {loading ? (
                <div className="col-span-1 md:col-span-2 text-center py-20 border border-dashed border-white/10 rounded-2xl">
                  <span className="font-mono text-violet-500 uppercase tracking-widest text-xs flex items-center justify-center gap-2">
                    <span className="w-2 h-2 bg-violet-500 rounded-full animate-ping" />
                    Fetching_Builds...
                  </span>
                </div>
              ) : filteredProjects.length > 0 ? (
                filteredProjects.slice(0, 4).map(p => (
                  <ProjectCard key={p.id || p.slug} project={p} layout="grid" />
                ))
              ) : (
                <div className="col-span-1 md:col-span-2 text-center py-20 border border-dashed border-white/10 rounded-2xl">
                  <p className="text-gray-400 font-mono text-sm uppercase tracking-widest mb-2">No_Results_Found</p>
                </div>
              )}
            </div>

            <div className="mt-20">
              <Link 
                href="/work" 
                className="work-archive-cta group relative flex flex-col items-center justify-center py-20 px-4 transition-all duration-700 overflow-hidden"
              >
                {/* Background Glow */}
                <div className="work-archive-cta-glow absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-1000"></div>
                
                <div className="relative z-10 text-center">
                  <div className="work-archive-cta-accent font-mono text-[10px] uppercase tracking-[0.6em] mb-6 opacity-50 group-hover:opacity-100 transition-opacity">Full_Archive_Access</div>
                  <h3 className="work-archive-cta-title text-4xl md:text-7xl font-black tracking-tighter uppercase italic leading-none mb-8">
                    Explore_Everything<span className="work-archive-cta-accent">_</span>
                  </h3>
                  <div className="work-archive-cta-detail flex items-center gap-4 transition-colors duration-500">
                    <span className="work-archive-cta-line h-[1px] w-12 group-hover:w-20 transition-all duration-700"></span>
                    <span className="font-mono text-xs uppercase tracking-widest">Enter_Work_Gallery</span>
                    <span className="work-archive-cta-line h-[1px] w-12 group-hover:w-20 transition-all duration-700"></span>
                  </div>
                </div>

                {/* Animated Corner Decor */}
                <div className="absolute top-0 right-0 p-8 opacity-20 group-hover:opacity-100 transition-opacity">
                  <svg className="work-archive-cta-accent w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path d="M7 17L17 7M17 7H7M17 7V17" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
              </Link>
            </div>
          </div>
        </RevealOnScroll>
      </section>

      <HubNavigation currentSlug="low-no-code-development" />

      <RevealOnScroll>
        <ContactSection />
      </RevealOnScroll>
    </>
  )
}
