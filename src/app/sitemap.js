import { fetchProjectSlugs } from '../lib/supabase'

export const revalidate = 300

const SITE_URL = 'https://sahedalomsumit.com'

const STATIC_ROUTES = [
  '/',
  '/work',
  '/process',
  '/faq',
  '/services',
  '/services/ui-ux-design',
  '/services/full-stack-development',
  '/services/low-no-code-development',
  '/services/framer',
  '/services/kajabi',
  '/services/app-development',
  '/estimate',
]

export default async function sitemap() {
  const projects = await fetchProjectSlugs()

  const staticEntries = STATIC_ROUTES.map((route) => ({
    url: `${SITE_URL}${route}`,
    changeFrequency: 'monthly',
    priority: route === '/' ? 1 : 0.8,
  }))

  const projectEntries = projects
    .filter((project) => project?.slug)
    .map((project) => ({
      url: `${SITE_URL}/work/${project.slug}`,
      lastModified: project.updated_at || project.created_at || undefined,
      changeFrequency: 'monthly',
      priority: 0.7,
    }))

  return [...staticEntries, ...projectEntries]
}
