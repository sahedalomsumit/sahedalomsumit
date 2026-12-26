import { cache } from 'react'
import { notFound } from 'next/navigation'
import ProjectDetail from '../../../views/ProjectDetail'
import { fetchProjectBySlug, fetchAdjacentProjects, fetchProjectSlugs } from '../../../lib/supabase'
import { buildMetadata } from '../../../lib/seo'

export const revalidate = 300

// Deduplicate the Supabase lookup between generateMetadata and the page render.
const getProject = cache((slug) => fetchProjectBySlug(slug))

export async function generateStaticParams() {
  const projects = await fetchProjectSlugs()
  return projects.filter((project) => project?.slug).map((project) => ({ slug: project.slug }))
}

export async function generateMetadata({ params }) {
  const { slug } = await params
  const project = await getProject(slug)

  if (!project) {
    return {
      title: 'Project Not Found | Sahed Alom Sumit',
      description: 'The requested case study could not be found.',
      robots: { index: false, follow: false },
    }
  }

  return buildMetadata({
    title: `${project.title} — Case Study`,
    description:
      project.shortDescription ||
      'Explore detailed project insights, design process, and technical implementation by Sahed Alom Sumit.',
    canonical: `/work/${slug}`,
    image: project.thumbnailUrl || project.thumbnail_url,
  })
}

export default async function Page({ params }) {
  const { slug } = await params
  const project = await getProject(slug)

  if (!project) {
    notFound()
  }

  const adjacent = await fetchAdjacentProjects(slug)

  return <ProjectDetail initialProject={project} initialAdjacent={adjacent} />
}
