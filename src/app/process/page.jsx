import Process from '../../views/Process'
import { buildMetadata } from '../../lib/seo'

export const metadata = buildMetadata({
  title: 'Work Methodology & Engineering Process',
  description:
    "A transparent, step-by-step breakdown of Sahed Alom Sumit's design methodology and scalable full-stack web engineering process.",
  canonical: '/process',
})

export default function Page() {
  return <Process />
}
