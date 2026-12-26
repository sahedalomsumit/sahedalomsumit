import Services from '../../views/Services'
import { buildMetadata } from '../../lib/seo'

export const metadata = buildMetadata({
  title: 'Web Design & Development Services',
  description:
    'Web design and development services by Sahed Alom Sumit: UI/UX design, responsive websites in Webflow, WordPress, Framer and Kajabi, frontend and backend development, mobile apps, and AI-assisted workflows.',
  canonical: '/services',
})

export default function Page() {
  return <Services />
}
