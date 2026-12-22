import { createClient } from '@supabase/supabase-js'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const SITE_URL = 'https://sahedalomsumit.com'
const SUPABASE_URL = 'https://zcfvrxvttbyhmemdyxfw.supabase.co'
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpjZnZyeHZ0dGJ5aG1lbWR5eGZ3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ2MzI5MDAsImV4cCI6MjA5MDIwODkwMH0.I4up28xh08dzrug3VQ28rMuEsfBq49mKji1DPlc71yU'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DIST_DIR = path.join(__dirname, '../dist')
const INDEX_HTML_PATH = path.join(DIST_DIR, 'index.html')

function escapeHtml(str) {
  if (!str) return ''
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function toAbsoluteUrl(url) {
  if (!url || typeof url !== 'string' || !url.trim()) {
    return `${SITE_URL}/img/og-image-sahedalomsumit.jpg`
  }
  let trimmed = url.trim()
  if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
    const cleanPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`
    trimmed = `${SITE_URL}${cleanPath}`
  }
  return trimmed
}

function setOrReplaceMeta(html, attr, name, content) {
  const regex = new RegExp(`<meta\\s+${attr}="${name}"\\s+content=".*?"\\s*\\/?>`, 'gi')
  const newTag = `<meta ${attr}="${name}" content="${content}" />`
  if (regex.test(html)) {
    let replaced = false
    return html.replace(regex, () => {
      if (!replaced) {
        replaced = true
        return newTag
      }
      return ''
    })
  }
  return html.replace('</head>', `    ${newTag}\n  </head>`)
}

async function generateSocialPages() {
  console.log('--- GENERATING STATIC SOCIAL PREVIEW PAGES ---')

  if (!fs.existsSync(INDEX_HTML_PATH)) {
    console.error(`ERROR: ${INDEX_HTML_PATH} does not exist. Run vite build first.`)
    process.exit(1)
  }

  const baseHtml = fs.readFileSync(INDEX_HTML_PATH, 'utf-8')
  const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

  // Pre-render project work case studies
  try {
    const { data: projects } = await supabase.from('projects').select('*')
    if (projects && projects.length > 0) {
      console.log(`Generating social pages for ${projects.length} project case studies...`)
      for (const proj of projects) {
        if (!proj.slug) continue
        const projTitle = `${proj.title} — Case Study | Sahed Alom Sumit`
        const projDesc = proj.short_description || 'Explore detailed project insights and technical implementation by Sahed Alom Sumit.'
        const projImage = toAbsoluteUrl(proj.thumbnail_url)
        const projUrl = `${SITE_URL}/work/${proj.slug}`

        let projHtml = baseHtml

        if (/<title>.*?<\/title>/i.test(projHtml)) {
          projHtml = projHtml.replace(/<title>.*?<\/title>/i, `<title>${escapeHtml(projTitle)}</title>`)
        } else {
          projHtml = projHtml.replace('</head>', `    <title>${escapeHtml(projTitle)}</title>\n  </head>`)
        }

        if (/<link\s+rel="canonical"\s+href=".*?"\s*\/?>/i.test(projHtml)) {
          projHtml = projHtml.replace(/<link\s+rel="canonical"\s+href=".*?"\s*\/?>/i, `<link rel="canonical" href="${projUrl}" />`)
        } else {
          projHtml = projHtml.replace('</head>', `    <link rel="canonical" href="${projUrl}" />\n  </head>`)
        }

        projHtml = setOrReplaceMeta(projHtml, 'name', 'description', escapeHtml(projDesc))
        projHtml = setOrReplaceMeta(projHtml, 'property', 'og:type', 'website')
        projHtml = setOrReplaceMeta(projHtml, 'property', 'og:url', projUrl)
        projHtml = setOrReplaceMeta(projHtml, 'property', 'og:title', escapeHtml(projTitle))
        projHtml = setOrReplaceMeta(projHtml, 'property', 'og:description', escapeHtml(projDesc))
        projHtml = setOrReplaceMeta(projHtml, 'property', 'og:image', projImage)
        projHtml = setOrReplaceMeta(projHtml, 'property', 'og:image:secure_url', projImage)
        projHtml = setOrReplaceMeta(projHtml, 'property', 'og:image:type', 'image/jpeg')
        projHtml = setOrReplaceMeta(projHtml, 'property', 'og:image:alt', escapeHtml(proj.title))
        projHtml = setOrReplaceMeta(projHtml, 'property', 'og:image:width', '1200')
        projHtml = setOrReplaceMeta(projHtml, 'property', 'og:image:height', '630')

        projHtml = setOrReplaceMeta(projHtml, 'name', 'twitter:card', 'summary_large_image')
        projHtml = setOrReplaceMeta(projHtml, 'name', 'twitter:title', escapeHtml(projTitle))
        projHtml = setOrReplaceMeta(projHtml, 'name', 'twitter:description', escapeHtml(projDesc))
        projHtml = setOrReplaceMeta(projHtml, 'name', 'twitter:image', projImage)
        projHtml = setOrReplaceMeta(projHtml, 'name', 'twitter:image:alt', escapeHtml(proj.title))

        const targetDir = path.join(DIST_DIR, 'work', proj.slug)
        fs.mkdirSync(targetDir, { recursive: true })
        fs.writeFileSync(path.join(targetDir, 'index.html'), projHtml)
        fs.writeFileSync(path.join(DIST_DIR, 'work', `${proj.slug}.html`), projHtml)
      }
    }
  } catch (err) {
    console.warn('Non-fatal: Error generating project social pages:', err)
  }

  console.log('SUCCESS: All social preview pages generated successfully in dist/')
}

generateSocialPages().catch(err => {
  console.error('CRITICAL ERROR in generateSocialPages:', err)
  process.exit(1)
})
