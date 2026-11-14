-- Portfolio content verified against the sibling tracker web and app repositories.
-- DML only: run against the sahedalomsumit portfolio database, not either app backend.
-- Existing project IDs, featured status, and ordering are preserved on conflict.
BEGIN;

INSERT INTO public.projects (
  slug, title, short_description, full_description, challenge, solution, results,
  key_features, tags, tech_stack, industry, live_url, thumbnail_url, gallery_urls,
  year, is_featured, display_order
)
VALUES (
  'salah-tracker-app',
  'Salah Tracker App',
  'An ad-free Android prayer tracker and responsive companion website for daily Salah, prayer history, progress insights, and Qaza planning.',
  'Salah Tracker pairs a Flutter Android app with a calm, green companion website. The app helps users log the five daily prayers and Friday Jummah, review their history, and build consistent habits through charts and streaks. Guest mode stores records locally; Google sign-in enables cloud backup and sync. The website presents app screenshots, onboarding, Free and Premium comparisons, FAQs, download links, and privacy, terms, and data-deletion pages. The current app interface is English.',
  'Daily prayer logging needs to be quick and respectful of real prayer routines, including Jummah, Qaza, and excused days. The app also needs to preserve offline edits and make sync understandable. The companion website must explain everyday tracking first, distinguish free essentials from paid tools, and present Qaza planning without overwhelming new users.',
  'I built the app with Flutter, Material 3, Riverpod, SQLite, and Supabase Auth/PostgreSQL, using fl_chart for progress views. Local edits remain pending until connectivity returns and sync runs. Prayer times, reminders, a home-screen widget, and manual sync status support everyday use. The companion website uses semantic HTML, custom responsive CSS, and vanilla JavaScript, with screenshot and onboarding grids, accessible mobile navigation, reduced-motion support, and shared legal-page styling.',
  'An Android app available on Google Play, supported by a responsive product website and dedicated legal pages. Core tracking remains ad-free, with optional monthly, yearly, or Lifetime Premium purchases for advanced tools. The website showcases eight app screens and six onboarding screens without requiring a frontend build step.',
  ARRAY[
    'Five daily prayers and Friday Jummah with prayer-status history',
    'Daily, weekly, monthly, and yearly statistics and streak tracking',
    'Guest mode, Google sign-in, cloud sync, and queued offline edits',
    'Prayer times, reminders, and an Android home-screen widget',
    'Premium Qaza calculations, advanced insights, and CSV export',
    'Ad-free core experience with Light, Dark, and System themes',
    'Responsive website with app screenshots, onboarding, FAQs, and plan comparisons',
    'Privacy policy, terms of service, and data-deletion information'
  ],
  ARRAY['App Development', 'Web Design', 'Web Development', 'Personal Project'],
  ARRAY['Flutter', 'Riverpod', 'Supabase', 'SQLite', 'fl_chart', 'HTML', 'CSS', 'JavaScript'],
  'Productivity',
  'https://play.google.com/store/apps/details?id=com.sahed.salah_tracker',
  '/img/portfolio/salah-tracker-showcase.png',
  ARRAY[
    '/img/portfolio/salah-tracker-screen-1.jpeg',
    '/img/portfolio/salah-tracker-screen-2.jpeg',
    '/img/portfolio/salah-tracker-screen-3.jpeg',
    '/img/portfolio/salah-tracker-screen-4.jpeg',
    '/img/portfolio/salah-tracker-screen-5.jpeg',
    '/img/portfolio/salah-tracker-screen-6.jpeg',
    '/img/portfolio/salah-tracker-screen-7.jpeg',
    '/img/portfolio/salah-tracker-screen-8.jpeg'
  ],
  '2026', false, 0
), (
  'money-tracker-app',
  'Money Tracker App',
  'A native Android income, expense, and savings tracker with flexible allocations, financial insights, and a responsive companion website.',
  'Money Tracker combines a native Kotlin Android app with a product website for explaining features, previewing screens, and reaching the Google Play download. Users record income and expenses, organize sources, allocate money automatically or through manual transfers, and review monthly and lifetime statistics. The app uses Jetpack Compose, Room, and Firebase. The companion website includes screenshot previews, Premium information, support links, and standalone privacy, terms, and data-deletion pages.',
  'Personal finance tracking needs to make entries fast while keeping allocations, transfers, and historical totals understandable. Guest users need a path to Google sign-in without losing their records, and offline behavior must be described accurately. The website also needs to clearly separate ad-supported free features, paid Premium benefits, and voluntary support.',
  'I built the Android interface with Kotlin and Jetpack Compose, using Room for account-scoped downloaded history and Firebase for authentication and cloud data. The allocation engine supports editable percentages, renamed buckets, manual transfers, and confirmation before historical recalculation. Inline arithmetic and duplicate detection simplify entry creation. The website uses semantic HTML, Tailwind CSS, custom styling, vanilla JavaScript, and GSAP/ScrollTrigger for galleries and motion, while legal pages remain readable without JavaScript or CDN scripts.',
  'A native Android app available on Google Play with a responsive product website. The free app supports income and expense tracking, allocations, and financial summaries with ads. Monthly, yearly, and Lifetime Premium options remove ads and unlock Emergency Funds and device-credential Screen Lock. Downloaded history remains readable offline; initial authentication, automatic duplicate merging, and some save acknowledgements require connectivity.',
  ARRAY[
    'Income and expense entries with nested sources and 12 seeded expense categories',
    'Automatic percentage allocations or manual transfers between custom-named buckets',
    'Inline arithmetic expressions in the amount field',
    'Duplicate detection and merging for matching entries',
    'Interactive monthly charts and lifetime financial statistics',
    'Firebase guest mode with Google account linking that preserves records',
    'Room-backed offline reading of downloaded history and cloud sync',
    'Premium ad removal, transfer-funded Emergency Funds, and Screen Lock',
    'Light, Dark, and System themes with guided onboarding',
    'Responsive website with screenshot previews and standalone legal pages'
  ],
  ARRAY['App Development', 'Web Design', 'Web Development', 'Personal Project'],
  ARRAY['Kotlin', 'Jetpack Compose', 'Room', 'Firebase', 'HTML', 'Tailwind CSS', 'JavaScript', 'GSAP'],
  'Personal Finance',
  'https://play.google.com/store/apps/details?id=com.sahed.money_tracker',
  '/img/portfolio/money-tracker-app.png',
  ARRAY[
    '/img/portfolio/money-tracker-screen-1.jpeg',
    '/img/portfolio/money-tracker-screen-2.jpeg',
    '/img/portfolio/money-tracker-screen-3.jpeg',
    '/img/portfolio/money-tracker-screen-4.jpeg',
    '/img/portfolio/money-tracker-screen-5.jpeg',
    '/img/portfolio/money-tracker-screen-6.jpeg',
    '/img/portfolio/money-tracker-screen-7.jpeg',
    '/img/portfolio/money-tracker-screen-8.jpg'
  ],
  '2026', false, 23
)
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  short_description = EXCLUDED.short_description,
  full_description = EXCLUDED.full_description,
  challenge = EXCLUDED.challenge,
  solution = EXCLUDED.solution,
  results = EXCLUDED.results,
  key_features = EXCLUDED.key_features,
  tags = EXCLUDED.tags,
  tech_stack = EXCLUDED.tech_stack,
  industry = EXCLUDED.industry,
  live_url = EXCLUDED.live_url,
  thumbnail_url = EXCLUDED.thumbnail_url,
  gallery_urls = EXCLUDED.gallery_urls,
  year = EXCLUDED.year;

COMMIT;
