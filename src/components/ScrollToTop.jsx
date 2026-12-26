'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

export default function ScrollToTop() {
  const pathname = usePathname()

  useEffect(() => {
    const hash = window.location.hash

    if (!hash) {
      window.scrollTo(0, 0)
    } else {
      // Wait one frame so the destination route content is mounted before scrolling.
      const frame = window.requestAnimationFrame(() => {
        const id = hash.replace('#', '')
        const element = document.getElementById(id)
        if (element) {
          const offset = 100 // Account for fixed header
          const elementPosition =
            element.getBoundingClientRect().top + window.scrollY
          window.scrollTo({
            top: elementPosition - offset,
            behavior: 'smooth',
          })
        }
      })

      if (window.gtag) {
        window.gtag('config', 'G-0HJ38WFG8P', {
          page_path: pathname,
        })
      }

      return () => window.cancelAnimationFrame(frame)
    }

    // Google Analytics pageview tracking
    if (window.gtag) {
      window.gtag('config', 'G-0HJ38WFG8P', {
        page_path: pathname,
      })
    }
  }, [pathname])

  return null
}
