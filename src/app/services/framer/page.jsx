import FramerDevelopment from '../../../views/FramerDevelopment'
import { buildMetadata } from '../../../lib/seo'

export const metadata = buildMetadata({
  title: 'Framer Development',
  description:
    'Award-winning Framer websites crafted with fluid physics animations, dynamic CMS structures, and custom React code integrations by Sahed Alom Sumit.',
  canonical: '/services/framer',
})

export default function Page() {
  return <FramerDevelopment />
}
