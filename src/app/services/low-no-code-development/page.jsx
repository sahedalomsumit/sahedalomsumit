import LowNoCodeDevelopment from '../../../views/LowNoCodeDevelopment'
import { fetchProjects } from '../../../lib/supabase'
import { buildMetadata } from '../../../lib/seo'

export const revalidate = 300

export const metadata = buildMetadata({
  title: 'Low/No-Code Web Development',
  description:
    "Here's an industry secret: most websites don't need custom code. They need the right platform, the right structure, and someone who knows how to push those tools to their limit. Whether it's a complex CMS in Webflow, a scalable store in Shopify, or a custom business site in WordPress — I use the best no-code tools to ship faster without compromising on quality or performance.",
  canonical: '/services/low-no-code-development',
})

export default async function Page() {
  const projects = await fetchProjects()
  return <LowNoCodeDevelopment projects={projects} />
}
