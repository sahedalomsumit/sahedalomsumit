import FullStackDevelopment from '../../../views/FullStackDevelopment'
import { fetchProjects } from '../../../lib/supabase'
import { buildMetadata } from '../../../lib/seo'

export const revalidate = 300

export const metadata = buildMetadata({
  title: 'Full-Stack Web Development',
  description:
    "There's a moment in every project when a platform reaches its ceiling. You need a custom dashboard, a complex data flow, an integration that doesn't exist as a plugin. That's when you need someone who writes the architecture from scratch — frontend to backend, database to deployment.",
  canonical: '/services/full-stack-development',
})

export default async function Page() {
  const projects = await fetchProjects()
  return <FullStackDevelopment projects={projects} />
}
