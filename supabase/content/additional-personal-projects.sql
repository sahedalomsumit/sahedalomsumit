-- Verified against the sibling app, extension, and companion website repositories.
-- Content only: target the portfolio database, not the apps' Firebase projects.
-- Preserve IDs, featured status, and ordering for existing records.
BEGIN;

INSERT INTO public.projects (
  slug, title, short_description, full_description, challenge, solution, results,
  key_features, tags, tech_stack, industry, live_url, thumbnail_url, gallery_urls,
  year, is_featured, display_order
)
VALUES (
  'my-own-vocabulary', 'My Own Vocabulary',
  'An offline-first Android vocabulary app with personal word lists, flashcards, quizzes, pronunciation, and optional cloud sync.',
  'My Own Vocabulary helps learners collect their own words and practice them through active recall. Languages, sources, and folders organize personal collections, with independent language pairs per folder. A responsive companion website introduces the app, previews its screens, and provides download and privacy information.',
  'Personal vocabulary needs flexible organization and meaningful practice without making connectivity or account creation a prerequisite. Language selection must remain independent of the speech voices installed on a device.',
  'I built the Android app with Kotlin, Jetpack Compose, Material 3, Room, and Firebase. Reactive local storage supports offline practice, while Google sign-in enables cloud synchronization. Native Android text-to-speech provides pronunciation where the device supports the selected language.',
  'A personal vocabulary toolkit with offline guest access, optional Google sign-in, three practice modes, learning activity views, and JSON data portability. Pronunciation depends on the device text-to-speech engine and installed voice data.',
  ARRAY['Languages, sources, and folders with per-folder language pairs', 'Searchable language catalog and custom ISO or BCP 47 codes', 'Multiple-choice quizzes, flashcards, and spelling practice', 'Mistake review and retry sessions', 'German article colors and article filters', 'Daily learning calendar, streaks, and favorites', 'Native pronunciation with speech rate and pitch controls', 'Offline Room storage, optional Firebase sync, and JSON backup', 'Light, Dark, and System themes', 'Responsive companion website and legal pages'],
  ARRAY['App Development', 'Web Design', 'Web Development', 'Personal Project'],
  ARRAY['Kotlin', 'Jetpack Compose', 'Material 3', 'Room', 'Firebase', 'Android TextToSpeech', 'HTML', 'CSS', 'JavaScript'],
  'Education',
  'https://play.google.com/store/apps/details?id=com.sahed.my_own_vocabulary',
  '/img/portfolio/my-own-vocabulary-showcase.jpg',
  ARRAY['/img/portfolio/my-own-vocabulary-screen-1.jpeg', '/img/portfolio/my-own-vocabulary-screen-2.jpeg', '/img/portfolio/my-own-vocabulary-screen-3.jpeg', '/img/portfolio/my-own-vocabulary-screen-4.jpeg', '/img/portfolio/my-own-vocabulary-screen-5.jpeg', '/img/portfolio/my-own-vocabulary-screen-6.jpeg', '/img/portfolio/my-own-vocabulary-screen-7.jpeg'],
  '2026', false, 24
), (
  'map-harvest', 'Map Harvest',
  'A client-side Chrome extension that collects Google Maps business listings, enriches contact details, and exports Excel-friendly CSV files.',
  'Map Harvest automates collecting business details from Google Maps search results. It scrolls listings, opens businesses, extracts available contact and review information, and can inspect linked business websites for email and social profiles. Its companion website documents the workflow and showcases the extension and exported results.',
  'Manual prospect research is repetitive, while business listings and linked websites expose inconsistent data. Exported phone numbers and localized review values also need careful handling to remain useful in spreadsheets.',
  'I built a Manifest V3 Chrome extension with vanilla JavaScript, DOM content scripts, and a background service worker. It uses fallback selectors, deduplication by business name and phone, optional website enrichment, and escaped CSV output with spreadsheet-friendly phone formatting.',
  'A browser-local research and export workflow with no dedicated analysis backend or API key. The repository currently documents installation through Chrome developer mode rather than a Chrome Web Store release. Collection depends on accessible listings and website content.',
  ARRAY['Automated scrolling and business listing extraction', 'Business names, phone numbers, websites, review counts, and ratings', 'Website enrichment for emails and social profile links', 'Deduplication by business name and phone number', 'Query-based CSV filenames and escaped CSV fields', 'Excel-friendly phone number formatting', 'Stop-and-export controls and progress feedback', 'Local browser processing without a dedicated backend', 'Companion website with extension and exported-results screenshots'],
  ARRAY['Browser Extension', 'Web Design', 'Web Development', 'Personal Project'],
  ARRAY['JavaScript', 'Chrome Extensions', 'Manifest V3', 'Service Workers', 'HTML', 'CSS', 'CSV'],
  'Business Tools',
  'https://github.com/sahedalomsumit/map-harvest',
  '/img/portfolio/map-harvest-showcase.png',
  ARRAY['/img/portfolio/map-harvest-extension-1.png', '/img/portfolio/map-harvest-extension-2.png', '/img/portfolio/map-harvest-extension-3.png', '/img/portfolio/map-harvest-extension-4.png', '/img/portfolio/map-harvest-extension-5.png', '/img/portfolio/map-harvest-desktop-1.png', '/img/portfolio/map-harvest-desktop-2.png', '/img/portfolio/map-harvest-desktop-3.png', '/img/portfolio/map-harvest-desktop-4.png'],
  '2026', false, 25
), (
  'document-viewer', 'Document Viewer',
  'An offline Android PDF reader with drawing, typed annotations, reading progress, and simplified Office document previews.',
  'Document Viewer provides a focused Android reading experience without ads, accounts, or internet permission. It opens PDFs and creates simplified offline text previews for Word, PowerPoint, and Excel files. A companion website presents the reading interface, annotation tools, privacy approach, and Google Play download.',
  'Reading and marking documents should not require an account or uploading private files. Smooth PDF navigation also needs bounded memory usage, while Office previews must communicate their limitations instead of implying full desktop-format fidelity.',
  'I built a native Android Views interface with recycled page views, background PDF rendering, a bounded bitmap cache, and local recent-file progress. Android PDF tools support drawing, typed text, and flattened PDF export. Apache POI and Android XML parsing provide bounded offline Office text extraction.',
  'An offline document reader for Android 7.0 and later. Original documents remain unchanged when exporting marked-up copies. Office previews do not preserve original formatting, images, or charts; exported annotations are flattened and do not retain searchable text, links, forms, or accessibility tags.',
  ARRAY['PDF reading with continuous scrolling, pinch zoom, and page jumps', 'Offline text previews for DOC, DOCX, PPT, PPTX, XLS, and XLSX', 'Draw, place typed text, and undo page marks', 'Export a separate flattened marked-up PDF', 'Continue-reading card and progress for recent documents', 'Share original files without modifying them', 'Bounded background page rendering and bitmap caching', 'No ads, accounts, or internet permission', 'Responsive companion website and privacy pages'],
  ARRAY['App Development', 'Web Design', 'Web Development', 'Personal Project'],
  ARRAY['Android', 'Android Views', 'Material Components', 'RecyclerView', 'PdfRenderer', 'Apache POI', 'HTML', 'CSS', 'JavaScript'],
  'Productivity',
  'https://play.google.com/store/apps/details?id=com.sahed.document_viewer',
  '/img/portfolio/document-viewer-showcase.jpg',
  ARRAY['/img/portfolio/document-viewer-screen-1.jpeg', '/img/portfolio/document-viewer-screen-2.jpeg', '/img/portfolio/document-viewer-screen-3.jpeg', '/img/portfolio/document-viewer-screen-4.jpeg', '/img/portfolio/document-viewer-screen-5.jpeg', '/img/portfolio/document-viewer-screen-6.jpeg'],
  '2026', false, 26
), (
  'detect-web-technology', 'Detect Web Technology',
  'A Chrome extension for discovering website technologies, inspecting colors and typography, and copying audit-ready Markdown and CSS.',
  'Detect Web Technology combines technology detection, a color picker, and a typography inspector in one Chrome extension. Developers, designers, and researchers can inspect a page, review available technology signals, sample colors, test detected fonts, and copy reusable findings without a remote analysis service.',
  'Understanding an unfamiliar website usually requires switching between multiple inspection tools. Technology signals are incomplete, and design research needs practical outputs rather than just a list of detected names.',
  'I built a Manifest V3 extension using JavaScript content scripts, a page-context probe, a background service worker, and a popup interface. A local signature catalog identifies technologies, while on-page inspectors expose computed styles and typography. Browser storage retains settings, color history, and favorites.',
  'A Chrome Web Store extension with a catalog of more than 180 technology signatures, design inspection tools, Markdown technology exports, and copyable CSS. Versions and confidence are shown when detection signals expose them; inspection does not require an account or remote analysis server.',
  ARRAY['Local detection across 180+ technology signatures', 'Technology search, category filtering, and available version signals', 'Screen eyedropper and computed element color inspection', 'HEX, RGB, and HSL color formats with history and favorites', 'Font family, size, weight, line-height, and letter-spacing inspection', 'Interactive font preview sandbox', 'Markdown technology exports and copyable CSS rules', 'Pause and rescan controls for dynamic pages', 'Dark and Light themes with browser-local settings'],
  ARRAY['Browser Extension', 'Web Development', 'Personal Project'],
  ARRAY['JavaScript', 'Chrome Extensions', 'Manifest V3', 'Service Workers', 'HTML', 'CSS', 'Chrome Storage'],
  'Developer Tools',
  'https://chromewebstore.google.com/detail/detect-web-technology/poehhkoikbjnmdjpbnihdbibpjkhakmb',
  '/img/portfolio/detect-web-technology-logo.svg',
  ARRAY[]::text[],
  '2026', false, 27
), (
  'app-blocker-pro', 'App Blocker Pro',
  'An Android focus toolkit with app and website blocking, time-based short-video limits, focus sessions, and local screen-time insights.',
  'App Blocker Pro helps users set practical boundaries around distracting apps, websites, and short-form video. It combines blocking rules, schedules, focus sessions, Pomodoro rounds, and on-device usage insights. Its responsive companion website explains the toolkit, permission requirements, privacy boundaries, and Google Play download.',
  'Focus tools need dependable local rules while respecting Android permission and background-execution limits. Cross-device settings must not be confused with usage-history uploads, and account upgrades should preserve an existing guest setup.',
  'I developed the Android toolkit with Kotlin, Android Views, Room, DataStore, and Firebase. Accessibility-based blocking and Android UsageStatsManager support local boundaries and screen-time views. An explicit settings-sync allowlist excludes usage history and device-local protection state, while field-level merging preserves independent edits.',
  'A focus toolkit with offline local settings, optional guest or Google settings sync, and Light, Dark, and System themes. Usage and website details remain on the device. Background delivery and blocking depend on required permissions and Android battery restrictions; cloud settings sync is not end-to-end encrypted.',
  ARRAY['App and website blocking with schedules and usage limits', 'Time-based Reels and Shorts restrictions in supported apps', 'Website and keyword filters in supported browsers', 'Timed focus sessions, reusable Focus Groups, and Pomodoro rounds', 'On-device screen-time insights and focus statistics', 'Rule-specific waiting, effort, NFC, and focus-goal unlock options', 'Offline guest access and Google account upgrade', 'Firebase settings-only sync with offline retries and merge handling', 'Light, Dark, and System themes', 'Responsive companion website with privacy and permission information'],
  ARRAY['App Development', 'Web Design', 'Web Development', 'Personal Project'],
  ARRAY['Kotlin', 'Android Views', 'Room', 'DataStore', 'Firebase', 'WorkManager', 'AccessibilityService', 'HTML', 'CSS', 'JavaScript'],
  'Productivity',
  'https://play.google.com/store/apps/details?id=com.sahed.app_blocker_pro',
  '/img/portfolio/app-blocker-pro-showcase.jpg',
  ARRAY['/img/portfolio/app-blocker-pro-screen-1.jpeg', '/img/portfolio/app-blocker-pro-screen-2.jpeg', '/img/portfolio/app-blocker-pro-screen-3.jpeg', '/img/portfolio/app-blocker-pro-screen-4.jpeg', '/img/portfolio/app-blocker-pro-screen-5.jpeg', '/img/portfolio/app-blocker-pro-screen-6.jpeg', '/img/portfolio/app-blocker-pro-screen-7.jpeg', '/img/portfolio/app-blocker-pro-screen-8.jpeg'],
  '2026', false, 28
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
