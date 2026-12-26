import KajabiDevelopment from '../../../views/KajabiDevelopment'
import { fetchProjects } from '../../../lib/supabase'
import { buildMetadata } from '../../../lib/seo'

export const revalidate = 300

export const metadata = buildMetadata({
  title: 'Kajabi Development',
  description:
    'Custom Kajabi portal architecture, high-converting membership sites, course platforms, and sales funnels designed and built by Sahed Alom Sumit.',
  canonical: '/services/kajabi',
})

export default async function Page() {
  const projects = await fetchProjects()
  return <KajabiDevelopment projects={projects} />
}
