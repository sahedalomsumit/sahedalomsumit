import AppDevelopment from '../../../views/AppDevelopment'
import { fetchProjects } from '../../../lib/supabase'
import { buildMetadata } from '../../../lib/seo'

export const revalidate = 300

export const metadata = buildMetadata({
  title: 'App Development & Tools',
  description:
    'High-performance Android applications built with native Kotlin and cross-platform Flutter, plus custom Google Chrome extensions engineered to streamline workflows and elevate digital capabilities.',
  canonical: '/services/app-development',
})

export default async function Page() {
  const projects = await fetchProjects()
  return <AppDevelopment projects={projects} />
}
