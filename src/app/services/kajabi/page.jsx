import KajabiDevelopment from '../../../views/KajabiDevelopment'
import { buildMetadata } from '../../../lib/seo'

export const metadata = buildMetadata({
  title: 'Kajabi Development',
  description:
    'Custom Kajabi portal architecture, high-converting membership sites, course platforms, and sales funnels designed and built by Sahed Alom Sumit.',
  canonical: '/services/kajabi',
})

export default function Page() {
  return <KajabiDevelopment />
}
