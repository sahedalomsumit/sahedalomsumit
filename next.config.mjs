/** @type {import('next').NextConfig} */

const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/$/, '')
const supabaseWsUrl = supabaseUrl ? supabaseUrl.replace(/^https:/, 'wss:') : ''
const supabaseConnectSources = [supabaseUrl, supabaseWsUrl].filter(Boolean).join(' ')
const supabaseImgSources = supabaseUrl ? ` ${supabaseUrl}` : ''

let supabaseImagePatterns = []
if (supabaseUrl) {
  try {
    supabaseImagePatterns = [
      {
        protocol: new URL(supabaseUrl).protocol.replace(':', ''),
        hostname: new URL(supabaseUrl).hostname,
        pathname: '/storage/v1/object/public/**',
      },
    ]
  } catch {
    supabaseImagePatterns = []
  }
}

const securityHeaders = [
  { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains; preload' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), fullscreen=(self)' },
];

if (process.env.NODE_ENV === 'production') {
  securityHeaders.push({
    key: 'Content-Security-Policy',
    value:
      `default-src 'self'; script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: blob:${supabaseImgSources} https://www.googletagmanager.com https://www.google.com https://www.google-analytics.com https://*.google-analytics.com; connect-src 'self'${supabaseConnectSources ? ` ${supabaseConnectSources}` : ''} https://www.googletagmanager.com https://www.google.com https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://challenges.cloudflare.com; frame-src https://www.youtube.com https://www.youtube-nocookie.com https://challenges.cloudflare.com; media-src 'self'; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests`,
  });
}

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    remotePatterns: supabaseImagePatterns,
  },
  env: {
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL || '',
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || '',
  },
  async redirects() {
    return [
      { source: '/portfolio', destination: '/work', statusCode: 301 },
      { source: '/portfolio/:slug', destination: '/work/:slug', statusCode: 301 },
      { source: '/quote', destination: '/estimate', statusCode: 301 },
      { source: '/services/tools', destination: '/services/app-development', statusCode: 301 },
      { source: '/services/framer-development', destination: '/services/framer', statusCode: 301 },
      { source: '/services/kajabi-development', destination: '/services/kajabi', statusCode: 301 },
    ];
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
