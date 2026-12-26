import './globals.css'
import Script from 'next/script'
import { Inter, JetBrains_Mono } from 'next/font/google'
import { ThemeProvider } from '../context/ThemeContext'
import CustomCursor from '../components/CustomCursor'
import Header from '../components/Header'
import Footer from '../components/Footer'
import ScrollToTop from '../components/ScrollToTop'
import ChatbotClient from '../components/ChatbotClient'
import { BASE_TITLE, DEFAULT_DESCRIPTION, buildMetadata } from '../lib/seo'

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800', '900'],
  variable: '--font-inter',
  display: 'swap',
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
})

const { alternates: _alternates, robots: _robots, ...sharedMetadata } = buildMetadata({
  title: 'Sahed Alom Sumit | Web Designer & Developer',
  description: DEFAULT_DESCRIPTION,
})

export const metadata = {
  metadataBase: new URL('https://sahedalomsumit.com'),
  ...sharedMetadata,
  icons: {
    icon: [{ url: '/img/favicon-sahed-alom-sumit.png', type: 'image/png' }],
    shortcut: ['/img/favicon-sahed-alom-sumit.png'],
  },
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
}

const personSchema = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Sahed Alom Sumit',
  url: 'https://sahedalomsumit.com',
  image: 'https://sahedalomsumit.com/img/og-image-sahedalomsumit.jpg',
  jobTitle: 'Web Designer & Developer',
  description:
    'Sahed Alom Sumit is a Web Designer & Developer based in Helsinki, Finland. You bring the idea. I turn it into a digital product that works.',
  email: 'sahedalomsumit@gmail.com',
  telephone: '+358415765539',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Helsinki',
    addressCountry: 'FI',
  },
  sameAs: [
    'https://linkedin.com/in/sahedalomsumit',
    'https://facebook.com/sahedalomsumit',
    'https://instagram.com/sahedalomsumit',
    'https://t.me/sahedalomsumit',
  ],
}

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`scroll-smooth ${inter.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
        <link rel="dns-prefetch" href="https://zcfvrxvttbyhmemdyxfw.supabase.co" />
        <link rel="preconnect" href="https://zcfvrxvttbyhmemdyxfw.supabase.co" crossOrigin="" />
      </head>
      <body className="selection:bg-violet-500 selection:text-white">
        <Script id="theme-init" strategy="beforeInteractive">
          {`try { var t = localStorage.getItem('theme'); document.documentElement.setAttribute('data-theme', t === 'light' ? 'light' : 'dark'); } catch (e) {}`}
        </Script>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
        />
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-0HJ38WFG8P"
          strategy="afterInteractive"
        />
        <Script id="gtag-init" strategy="afterInteractive">
          {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', 'G-0HJ38WFG8P');`}
        </Script>
        <div id="root">
          <ThemeProvider>
            <ScrollToTop />
            <CustomCursor />
            <Header />
            <main className="site-main pt-16">
              {children}
              <ChatbotClient />
            </main>
            <Footer />
          </ThemeProvider>
        </div>
      </body>
    </html>
  )
}
