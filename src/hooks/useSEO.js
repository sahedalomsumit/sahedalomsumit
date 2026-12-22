import { useEffect } from 'react'

const BASE_TITLE = 'Sahed Alom Sumit'
const DEFAULT_IMAGE = 'https://sahedalomsumit.com/img/og-image-sahedalomsumit.jpg'
const SITE_URL = 'https://sahedalomsumit.com'
const DEFAULT_DESCRIPTION = "Sahed Alom Sumit is a Web Designer & Developer based in Helsinki, Finland. You bring the idea. I turn it into a digital product that works. 150+ digital projects delivered for founders, brands, and agencies worldwide."

export function formatDocumentTitle(title) {
  if (!title || !title.trim()) {
    return `${BASE_TITLE} | Web Designer & Developer`
  }

  let clean = title.trim()

  // Remove any redundant trailing separator + "Sahed Alom Sumit" (e.g. " | Sahed Alom Sumit")
  const trailingRegex = new RegExp(`\\s*[|—–-]\\s*${BASE_TITLE}$`, 'i')
  while (trailingRegex.test(clean)) {
    clean = clean.replace(trailingRegex, '').trim()
  }

  if (!clean) {
    return `${BASE_TITLE} | Web Designer & Developer`
  }

  // If the title already starts with "Sahed Alom Sumit" (e.g. Home page title), do not append duplicate to the end
  if (clean.toLowerCase().startsWith(BASE_TITLE.toLowerCase())) {
    return clean
  }

  return `${clean} | ${BASE_TITLE}`
}

export function toAbsoluteUrl(url) {
  if (!url || typeof url !== 'string' || !url.trim()) {
    return DEFAULT_IMAGE
  }
  const trimmed = url.trim()
  let absolute = trimmed
  if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
    const cleanPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`
    absolute = `${SITE_URL}${cleanPath}`
  }
  return absolute
}

function setMeta(selector, attribute, value) {
  if (!value) return
  let el = document.querySelector(selector)
  if (!el) {
    el = document.createElement('meta')
    if (selector.startsWith('meta[name=')) {
      const match = selector.match(/name="([^"]+)"/)
      if (match) el.setAttribute('name', match[1])
    } else if (selector.startsWith('meta[property=')) {
      const match = selector.match(/property="([^"]+)"/)
      if (match) el.setAttribute('property', match[1])
    }
    document.head.appendChild(el)
  }
  el.setAttribute(attribute, value)
}

export function useSEO({
  title,
  description,
  canonical,
  image,
  noindex = false,
}) {
  useEffect(() => {
    // 1. Title Tag
    const fullTitle = formatDocumentTitle(title)
    document.title = fullTitle

    // 2. Description & Image
    const activeDescription = description || DEFAULT_DESCRIPTION
    const activeImage = toAbsoluteUrl(image)
    const fullCanonical = canonical
      ? `${SITE_URL}${canonical.startsWith('/') ? '' : '/'}${canonical}`
      : `${SITE_URL}/`

    // 3. Standard Meta Description
    setMeta('meta[name="description"]', 'content', activeDescription)
    setMeta('meta[name="author"]', 'content', BASE_TITLE)

    // 4. OpenGraph Tags
    setMeta('meta[property="og:title"]', 'content', fullTitle)
    setMeta('meta[property="og:description"]', 'content', activeDescription)
    setMeta('meta[property="og:url"]', 'content', fullCanonical)
    setMeta('meta[property="og:type"]', 'content', 'website')
    setMeta('meta[property="og:site_name"]', 'content', BASE_TITLE)
    setMeta('meta[property="og:image"]', 'content', activeImage)
    setMeta('meta[property="og:image:secure_url"]', 'content', activeImage)
    setMeta('meta[property="og:image:alt"]', 'content', title || BASE_TITLE)
    setMeta('meta[property="og:image:width"]', 'content', '1733')
    setMeta('meta[property="og:image:height"]', 'content', '907')
    setMeta('meta[property="og:image:type"]', 'content', 'image/jpeg')

    // 5. Twitter Card Tags
    setMeta('meta[name="twitter:card"]', 'content', 'summary_large_image')
    setMeta('meta[name="twitter:title"]', 'content', fullTitle)
    setMeta('meta[name="twitter:description"]', 'content', activeDescription)
    setMeta('meta[name="twitter:image"]', 'content', activeImage)
    setMeta('meta[name="twitter:image:alt"]', 'content', title || BASE_TITLE)
    setMeta('meta[name="twitter:creator"]', 'content', '@sahedalomsumit')
    setMeta('meta[name="twitter:site"]', 'content', '@sahedalomsumit')

    // 6. Canonical Link
    let canonicalEl = document.querySelector('link[rel="canonical"]')
    if (!canonicalEl) {
      canonicalEl = document.createElement('link')
      canonicalEl.setAttribute('rel', 'canonical')
      document.head.appendChild(canonicalEl)
    }
    canonicalEl.setAttribute('href', fullCanonical)

    // 7. Robots Tag
    let robotsEl = document.querySelector('meta[name="robots"]')
    if (noindex) {
      if (!robotsEl) {
        robotsEl = document.createElement('meta')
        robotsEl.setAttribute('name', 'robots')
        document.head.appendChild(robotsEl)
      }
      robotsEl.setAttribute('content', 'noindex, nofollow')
    } else if (robotsEl) {
      robotsEl.setAttribute('content', 'index, follow')
    }

    // Cleanup on unmount
    return () => {
      if (noindex && robotsEl) {
        robotsEl.setAttribute('content', 'index, follow')
      }
    }
  }, [title, description, canonical, image, noindex])
}
