import UIUXDesign from '../../../views/UIUXDesign'
import { buildMetadata } from '../../../lib/seo'

export const metadata = buildMetadata({
  title: 'UI/UX Design',
  description:
    "Every great digital product starts with a conversation, not a canvas. Before I open Figma, before I pick a single color, I sit with you and ask the hard questions: Who's using this? What are they trying to do? What's standing in their way? That's where design begins — at the intersection of empathy and intent.",
  canonical: '/services/ui-ux-design',
})

export default function Page() {
  return <UIUXDesign />
}
