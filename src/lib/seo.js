export const BASE_TITLE = 'Sahed Alom Sumit'
export const DEFAULT_IMAGE = 'https://sahedalomsumit.com/img/og-image-sahedalomsumit.jpg'
export const SITE_URL = 'https://sahedalomsumit.com'
export const DEFAULT_DESCRIPTION =
  "Sahed Alom Sumit is a Web Designer & Developer based in Helsinki, Finland. You bring the idea. I turn it into a digital product that works. 150+ digital projects delivered for founders, brands, and agencies worldwide."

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

export function getImageType(url) {
  const clean = (url || '').split('?')[0].toLowerCase()
  if (clean.endsWith('.png')) return 'image/png'
  if (clean.endsWith('.webp')) return 'image/webp'
  if (clean.endsWith('.gif')) return 'image/gif'
  return 'image/jpeg'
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
  // Social platforms do not support SVG preview images.
  if (absolute.split('?')[0].toLowerCase().endsWith('.svg')) {
    return DEFAULT_IMAGE
  }
  return absolute
}

export function buildMetadata({
  title,
  description,
  canonical,
  image,
  noindex = false,
} = {}) {
  const fullTitle = formatDocumentTitle(title)
  const activeDescription = description || DEFAULT_DESCRIPTION
  const activeImage = toAbsoluteUrl(image)
  const isDefaultImage = activeImage === DEFAULT_IMAGE
  const fullCanonical = canonical
    ? `${SITE_URL}${canonical.startsWith('/') ? '' : '/'}${canonical}`
    : `${SITE_URL}/`

  return {
    title: fullTitle,
    description: activeDescription,
    authors: [{ name: BASE_TITLE }],
    robots: noindex ? 'noindex, nofollow' : 'index, follow',
    alternates: {
      canonical: fullCanonical,
    },
    openGraph: {
      type: 'website',
      url: fullCanonical,
      title: fullTitle,
      description: activeDescription,
      siteName: BASE_TITLE,
      images: [
        {
          url: activeImage,
          ...(isDefaultImage ? { width: 1733, height: 907 } : {}),
          type: getImageType(activeImage),
          alt: title || BASE_TITLE,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description: activeDescription,
      images: [
        {
          url: activeImage,
          alt: title || BASE_TITLE,
        },
      ],
      creator: '@sahedalomsumit',
      site: '@sahedalomsumit',
    },
  }
}
