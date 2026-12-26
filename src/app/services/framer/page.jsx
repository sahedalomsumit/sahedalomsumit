import FramerDevelopment from '../../../views/FramerDevelopment'
import { fetchProjects } from '../../../lib/supabase'
import { buildMetadata } from '../../../lib/seo'

export const revalidate = 300

export const metadata = buildMetadata({
  title: 'Framer Development',
  description:
    'Award-winning Framer websites crafted with fluid physics animations, dynamic CMS structures, and custom React code integrations by Sahed Alom Sumit.',
  canonical: '/services/framer',
})

export default async function Page() {
  const projects = await fetchProjects()
  return <FramerDevelopment projects={projects} />
}
