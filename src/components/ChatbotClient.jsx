'use client'

import dynamic from 'next/dynamic'

const SahedChatbot = dynamic(() => import('./SahedChatbot'), {
  ssr: false,
  loading: () => null,
})

export default function ChatbotClient() {
  return <SahedChatbot />
}
