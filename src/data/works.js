/* ═══════════════════════════════════════════════════════════════════════════
   ARSH.DEV — the ONE file to edit for services, projects and agency details.

   • SERVICES: one entry per door, in door order.
   • Each service's `projects` array is what shows inside its room.
   • Thumbnails: replace the placeholder helpers with your own files, e.g.
       thumb: '/works/web/acme.jpg'      (put the file in /public/works/web/)
   • Video projects: `video` is an .mp4 URL (hover preview), `poster` the still.
   • App projects: `screens` is an array of 1-3 phone screenshots.
   ═══════════════════════════════════════════════════════════════════════════ */
import { siteShot, videoPoster, designArt, appScreen } from '../lib/placeholder.js';
import { BRAND, DOORS_CONFIG, ACCENT_COLORS } from '../config/brand.js';

export const AGENCY = {
  name: BRAND.name,
  email: 'arshdevstudio@gmail.com',
  phone: '+91 99254 79830',
  location: `${BRAND.foundedLocation} · ${BRAND.reach}`,
  socials: [
    { label: 'Instagram', href: 'https://instagram.com/' },
    { label: 'LinkedIn', href: 'https://linkedin.com/' },
    { label: 'Behance', href: 'https://behance.net/' },
    { label: 'GitHub', href: 'https://github.com/' },
  ],
};

const C = {
  web: ACCENT_COLORS.web.lightMode.hex,
  video: ACCENT_COLORS.video.lightMode.hex,
  graphic: ACCENT_COLORS.graphic.lightMode.hex,
  app: ACCENT_COLORS.app.lightMode.hex,
  marketing: ACCENT_COLORS.marketing.lightMode.hex,
};

export const SERVICES = [
  {
    id: DOORS_CONFIG[0].id,
    hash: 'web',
    label: DOORS_CONFIG[0].name,
    tag: DOORS_CONFIG[0].tag,
    plate: DOORS_CONFIG[0].name,
    accent: ACCENT_COLORS.web.lightMode.hex,
    accentDark: ACCENT_COLORS.web.darkMode.hex,
    accentVar: ACCENT_COLORS.web.cssVar,
    oneLiner: DOORS_CONFIG[0].description,
    hoverCopy: DOORS_CONFIG[0].hoverCopy,
    intro:
      'From a sharp landing page to a full web app: we design, build and launch sites that load fast, rank well and turn visitors into customers.',
    points: ['Design & development', 'Next.js, React, Webflow', 'SEO & performance', 'Launch & care'],
    projects: [
      { title: 'Northwind Studio', client: 'Architecture firm', tools: ['Next.js', 'GSAP', 'Sanity'], link: 'https://example.com', thumb: siteShot('nw', C.web, 'Northwind') },
      { title: 'Kova Coffee', client: 'E-commerce', tools: ['Shopify', 'Liquid', 'Figma'], link: 'https://example.com', thumb: siteShot('kova', C.web, 'Kova Coffee') },
      { title: 'Ledgerly', client: 'SaaS dashboard', tools: ['React', 'Tailwind', 'Supabase'], link: 'https://example.com', thumb: siteShot('ledger', C.web, 'Ledgerly') },
      { title: 'Atlas Travel', client: 'Booking platform', tools: ['Next.js', 'Stripe'], link: 'https://example.com', thumb: siteShot('atlas', C.web, 'Atlas') },
      { title: 'Mira Clinic', client: 'Healthcare', tools: ['Webflow', 'Lottie'], link: 'https://example.com', thumb: siteShot('mira', C.web, 'Mira Clinic') },
    ],
  },
  {
    id: DOORS_CONFIG[1].id,
    hash: 'video',
    label: DOORS_CONFIG[1].name,
    tag: DOORS_CONFIG[1].tag,
    plate: DOORS_CONFIG[1].name,
    accent: ACCENT_COLORS.video.lightMode.hex,
    accentDark: ACCENT_COLORS.video.darkMode.hex,
    accentVar: ACCENT_COLORS.video.cssVar,
    oneLiner: DOORS_CONFIG[1].description,
    hoverCopy: DOORS_CONFIG[1].hoverCopy,
    intro:
      'Reels, YouTube, ads and brand films. We cut for pace, colour-grade for mood and design sound so every frame earns its place.',
    points: ['Short-form reels', 'YouTube long-form', 'Ads & brand films', 'Colour & sound'],
    projects: [
      { title: 'Summer Drop', client: 'Fashion ad · 30s', tools: ['Premiere Pro', 'DaVinci'], video: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4', poster: videoPoster('blaze', C.video, 'Summer Drop') },
      { title: 'Into the Wild', client: 'Travel vlog', tools: ['Final Cut', 'After Effects'], video: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4', poster: videoPoster('escape', C.video, 'Into the Wild') },
      { title: 'Launch Day', client: 'Product reel', tools: ['Premiere Pro', 'AE'], video: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4', poster: videoPoster('fun', C.video, 'Launch Day') },
      { title: 'Ride Out', client: 'Brand film', tools: ['DaVinci Resolve'], video: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4', poster: videoPoster('joy', C.video, 'Ride Out') },
      { title: 'Bloom', client: 'Music visual', tools: ['After Effects'], video: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4', poster: videoPoster('bloom', C.video, 'Bloom') },
      { title: 'Meltdown', client: 'YouTube series', tools: ['Premiere Pro'], video: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4', poster: videoPoster('melt', C.video, 'Meltdown') },
    ],
  },
  {
    id: DOORS_CONFIG[2].id,
    hash: 'graphic',
    label: DOORS_CONFIG[2].name,
    tag: DOORS_CONFIG[2].tag,
    plate: DOORS_CONFIG[2].name,
    accent: ACCENT_COLORS.graphic.lightMode.hex,
    accentDark: ACCENT_COLORS.graphic.darkMode.hex,
    accentVar: ACCENT_COLORS.graphic.cssVar,
    oneLiner: DOORS_CONFIG[2].description,
    hoverCopy: DOORS_CONFIG[2].hoverCopy,
    intro:
      'Identity systems, logos, posters and scroll-stopping social creatives, designed around your audience and consistent across every platform.',
    points: ['Logos & identity', 'Brand kits', 'Social creatives', 'Print & posters'],
    projects: [
      { title: 'Halo', client: 'Logo mark', tools: ['Illustrator'], kind: 'logo', thumb: designArt('halo', C.graphic, 'logo', 'halo') },
      { title: 'Neon Nights', client: 'Event poster', tools: ['Photoshop', 'Illustrator'], kind: 'poster', thumb: designArt('neon', C.graphic, 'poster', 'NEON') },
      { title: 'Verde Kit', client: 'Brand kit', tools: ['Figma', 'Illustrator'], kind: 'grid', thumb: designArt('verde', C.graphic, 'grid', 'Verde brand kit') },
      { title: 'Prism', client: 'Logo mark', tools: ['Illustrator'], kind: 'logo', thumb: designArt('prism', C.graphic, 'logo', 'prism') },
      { title: 'Sol Social', client: 'Social creatives', tools: ['Canva', 'Photoshop'], kind: 'grid', thumb: designArt('sol', C.graphic, 'grid', 'Sol — 30 posts') },
      { title: 'Wave Fest', client: 'Festival poster', tools: ['Illustrator'], kind: 'poster', thumb: designArt('wave', C.graphic, 'poster', 'WAVE') },
    ],
  },
  {
    id: DOORS_CONFIG[3].id,
    hash: 'app',
    label: DOORS_CONFIG[3].name,
    tag: DOORS_CONFIG[3].tag,
    plate: DOORS_CONFIG[3].name,
    accent: ACCENT_COLORS.app.lightMode.hex,
    accentDark: ACCENT_COLORS.app.darkMode.hex,
    accentVar: ACCENT_COLORS.app.cssVar,
    oneLiner: DOORS_CONFIG[3].description,
    hoverCopy: DOORS_CONFIG[3].hoverCopy,
    intro:
      'We scope, design and ship mobile apps people actually keep on their home screen: cross-platform or native, tested on real devices.',
    points: ['Product scoping', 'iOS & Android', 'Flutter / React Native', 'Store launch'],
    projects: [
      { title: 'FitPulse', client: 'Fitness tracker', tools: ['Flutter', 'Firebase'], screens: [appScreen('fit', C.app, 'FitPulse'), appScreen('fit', C.app, '', 1), appScreen('fit', C.app, '', 2)] },
      { title: 'Spendwise', client: 'Finance app', tools: ['React Native', 'Expo'], screens: [appScreen('spend', C.app, 'Spendwise'), appScreen('spend', C.app, '', 1)] },
      { title: 'Plantly', client: 'Plant care', tools: ['SwiftUI'], screens: [appScreen('plant', C.app, 'Plantly'), appScreen('plant', C.app, '', 2)] },
      { title: 'Rydr', client: 'Ride booking', tools: ['Kotlin', 'Maps SDK'], screens: [appScreen('rydr', C.app, 'Rydr'), appScreen('rydr', C.app, '', 1)] },
    ],
  },
  {
    id: DOORS_CONFIG[4].id,
    hash: 'marketing',
    label: DOORS_CONFIG[4].name,
    tag: DOORS_CONFIG[4].tag,
    plate: DOORS_CONFIG[4].name,
    accent: ACCENT_COLORS.marketing.lightMode.hex,
    accentDark: ACCENT_COLORS.marketing.darkMode.hex,
    accentVar: ACCENT_COLORS.marketing.cssVar,
    oneLiner: DOORS_CONFIG[4].description,
    hoverCopy: DOORS_CONFIG[4].hoverCopy,
    intro:
      'Performance marketing, viral content distribution, and SEO systems engineered to turn attention into sustainable, high-margin revenue.',
    points: ['Meta & Google Ads', 'Content Distribution', 'SEO & Funnel Optimization', 'Analytics & Attribution'],
    projects: [
      { title: 'Aura Growth', client: 'D2C Fashion · 4.2x ROAS', tools: ['Meta Ads', 'Shopify Plus'], link: 'https://example.com', thumb: siteShot('aura', ACCENT_COLORS.marketing.lightMode.hex, 'Aura') },
      { title: 'Pulse Launch', client: 'Fintech App · 120k Users', tools: ['TikTok', 'Google UAC'], link: 'https://example.com', thumb: siteShot('pulse', ACCENT_COLORS.marketing.lightMode.hex, 'Pulse') },
      { title: 'Founders Circle', client: 'B2B SaaS · 380 Qualified Leads', tools: ['LinkedIn Ads', 'HubSpot'], link: 'https://example.com', thumb: siteShot('b2b', ACCENT_COLORS.marketing.lightMode.hex, 'Circle') },
      { title: 'Apex Performance', client: 'E-commerce Brand · $1.4M Scaled', tools: ['Google Performance Max', 'Klaviyo'], link: 'https://example.com', thumb: siteShot('apex', ACCENT_COLORS.marketing.lightMode.hex, 'Apex') },
    ],
  },
];

export const serviceById = (id) => SERVICES.find((s) => s.id === id);
export const serviceByHash = (hash) => SERVICES.find((s) => s.hash === hash);

/* Budget ranges shown in the booking form, per currency. */
export const BUDGETS = {
  USD: ['Under $500', '$500 – $1,500', '$1,500 – $5,000', '$5,000+'],
  GBP: ['Under £400', '£400 – £1,200', '£1,200 – £4,000', '£4,000+'],
  INR: ['Under ₹40,000', '₹40,000 – ₹1.25 lakh', '₹1.25 – ₹4 lakh', '₹4 lakh+'],
};

export const COUNTRY_CODES = [
  { code: '+91', label: 'IN +91' },
  { code: '+1', label: 'US/CA +1' },
  { code: '+44', label: 'UK +44' },
  { code: '+61', label: 'AU +61' },
  { code: '+971', label: 'AE +971' },
  { code: '+65', label: 'SG +65' },
  { code: '+49', label: 'DE +49' },
  { code: '+33', label: 'FR +33' },
  { code: '+81', label: 'JP +81' },
  { code: '+27', label: 'ZA +27' },
];

/* About section. Leave TEAM empty to hide the team cards. */
export const ABOUT = {
  lines: [
    'ARSH.DEV is a small creative and technical studio.',
    'We write the code, cut the film, draw the mark and ship the app, so you only ever talk to one team.',
    'Remote-first, working with founders and brands worldwide.',
  ],
  stats: [
    { value: '20+', label: 'Projects shipped' },
    { value: '3', label: 'Team members' },
    { value: '24h', label: 'Reply time' },
  ],
};

export const TEAM = [
  {
    name: 'Krishna Kushwaha',
    role: 'Founder · Developer',
    initials: 'KK',
    avatar: '/team/krishna.jpg',
    avatarPosition: 'center 22%',
  },
  {
    name: 'Nizam Udhecha',
    role: 'Co-Founder · Developer',
    initials: 'NU',
    avatar: '/team/nizam.jpg',
    avatarPosition: 'center 18%',
  },
  {
    name: 'Sachin Chaubey',
    role: 'Co-Founder · Marketing',
    initials: 'SC',
    avatar: '/team/sachin.jpg',
    avatarPosition: 'center 45%',
  },
];
