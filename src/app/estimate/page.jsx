import Estimate from '../../views/Estimate'
import { buildMetadata } from '../../lib/seo'

export const metadata = buildMetadata({
  title: 'Project Estimate Calculator',
  description:
    'Get an instant project estimate for your web build. Transparent pricing at €30/h for high-end Webflow, WordPress, and Custom development.',
  canonical: '/estimate',
})

export default function Page() {
  return <Estimate />
}
