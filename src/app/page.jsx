import Home from '../views/Home'
import { fetchFeaturedProjects } from '../lib/supabase'
import { buildMetadata } from '../lib/seo'

export const revalidate = 300

export const metadata = buildMetadata({
  title: 'Sahed Alom Sumit | Web Designer & Developer',
  description:
    'Sahed Alom Sumit is a Web Designer & Developer based in Helsinki, Finland. You bring the idea. I turn it into a digital product that works. 150+ digital projects delivered for founders, brands, and agencies worldwide.',
  canonical: '/',
})

export default async function Page() {
  const featured = await fetchFeaturedProjects()
  return <Home initialFeatured={featured} />
}
