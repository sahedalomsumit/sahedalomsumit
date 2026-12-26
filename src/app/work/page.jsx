import Work from '../../views/Work'
import { fetchProjects } from '../../lib/supabase'
import { buildMetadata } from '../../lib/seo'

export const revalidate = 300

export const metadata = buildMetadata({
  title: 'Selected Work & Case Studies',
  description:
    'Explore selected work by Sahed Alom Sumit — digital products and case studies across Webflow, WordPress, Framer, Kajabi, React, Next.js, and mobile apps.',
  canonical: '/work',
})

export default async function Page() {
  const projects = await fetchProjects()
  return <Work initialProjects={projects} />
}
