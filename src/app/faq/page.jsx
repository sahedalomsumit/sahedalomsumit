import Faq from '../../views/Faq'
import { buildMetadata } from '../../lib/seo'

export const metadata = buildMetadata({
  title: 'Frequently Asked Questions & Answers',
  description:
    'Answers to common questions about working with Sahed Alom Sumit on UI/UX design, Webflow, WordPress, React, mobile apps, AI-assisted workflows, and project timelines.',
  canonical: '/faq',
})

export default function Page() {
  return <Faq />
}
