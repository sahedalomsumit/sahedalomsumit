import Faq from '../../views/Faq'
import { fetchFaqs } from '../../lib/supabase'
import { buildMetadata } from '../../lib/seo'

export const revalidate = 300

export const metadata = buildMetadata({
  title: 'Frequently Asked Questions & Answers',
  description:
    'Answers to common questions about working with Sahed Alom Sumit on UI/UX design, Webflow, WordPress, React, mobile apps, AI-assisted workflows, and project timelines.',
  canonical: '/faq',
})

export default async function Page() {
  const faqs = await fetchFaqs()
  return <Faq initialFaqs={faqs} />
}
