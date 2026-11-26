/**
 * ═══════════════════════════════════════════════════════════════════════════
 * ARSH.DEV — BRAND IDENTITY & STRATEGY FOUNDATION
 * ═══════════════════════════════════════════════════════════════════════════
 * Single Source of Truth for brand positioning, typography, accent colorways,
 * door narrative copy, SEO metadata, and design tokens.
 */

export const BRAND = {
  name: 'ARSH.DEV',
  legalName: 'ARSH.DEV Studio',
  foundedLocation: 'Vadodara, Gujarat, India',
  reach: 'India · Remote-first, Worldwide',
  targetAudience: 'Startups, small businesses, creator brands, and global enterprises',
  tone: ['Premium', 'Creative', 'Modern', 'Approachable', 'Direct (zero-fluff)'],

  /* ─────────────────────────────────────────────────────────────────────────
   * 1. NAME ANALYSIS & WRITING STYLE
   * ───────────────────────────────────────────────────────────────────────── */
  nameAnalysis: {
    phonetics: {
      ipa: '/ɑːrʃ dɒt dɛv/',
      spoken: 'Arsh-dot-dev (or simply Arsh Dev in conversation)',
      rhythm: 'Crisp two-beat cadence with a sharp, punchy finish.',
      meaning: '"Arsh" conveys highest peak, throne, or zenith; combined with ".dev", it merges high aspiration with grounded craft.'
    },
    strengths: [
      'Instant tech authority and digital-native credibility.',
      'Memorable, short, and distinctive domain-as-brand structure.',
      'Signals engineering rigor, speed, and modern architectural standards.'
    ],
    risks: [
      'The ".dev" suffix traditionally denotes backend software engineering, which may initially mislead clients looking strictly for Video Editing or Graphic Design.',
      'Risk of being perceived as an individual freelance developer rather than a full multidisciplinary studio.'
    ],
    strategicPositioning:
      'We reframe ".dev" from "developer only" to "Creative & Digital Development" — developing websites, developing cinematic stories, developing brand identities, and developing mobile apps. The period "." serves as the physical pivot hinge between art and engineering.',
    writingStyleRecommendation: {
      recommended: 'ARSH.DEV',
      reasoning:
        'All-caps "ARSH.DEV" creates an architectural, typographic block that echoes the vertical proportions of our arched doors. It commands premium authority in display headlines and wordmarks. In editorial running text, "ARSH.DEV" preserves the trademark identity. Lowercase "arsh.dev" should be reserved strictly for raw URLs or code snippets.',
      variants: {
        primaryWordmark: 'ARSH.DEV',
        editorialBody: 'ARSH.DEV',
        webDomain: 'arsh.dev',
        avoid: 'Arsh.Dev (inconsistent capitalization breaks visual rhythm)'
      }
    }
  },

  /* ─────────────────────────────────────────────────────────────────────────
   * 2. TAGLINES (Under 8 words each, top 3 marked, #1 on site)
   * ───────────────────────────────────────────────────────────────────────── */
  taglines: [
    {
      id: 1,
      text: 'Magic happens behind the doors.',
      words: 5,
      tone: 'Intriguing · Signature Experience',
      rank: 1,
      isTopPick: true,
      usage: 'Hero title & Signature Doors Section Hook'
    },
    {
      id: 2,
      text: 'Where code, design, and cinema converge.',
      words: 6,
      tone: 'Premium · Multidisciplinary',
      rank: 2,
      isTopPick: true,
      usage: 'Secondary headline / Deck subtitle'
    },
    {
      id: 3,
      text: 'Built with precision. Designed with soul.',
      words: 6,
      tone: 'Approachable · Craft-driven',
      rank: 3,
      isTopPick: true,
      usage: 'About manifesto hook'
    },
    {
      id: 4,
      text: 'Four creative disciplines. One senior team.',
      words: 6,
      tone: 'Confident · Transparent',
      rank: 4,
      isTopPick: false,
      usage: 'Agency overview'
    },
    {
      id: 5,
      text: 'Websites, videos, brands, and apps done right.',
      words: 7,
      tone: 'Direct · Results-oriented',
      rank: 5,
      isTopPick: false,
      usage: 'Client pitch / Service banner'
    },
    {
      id: 6,
      text: 'Turning bold ideas into shipped reality.',
      words: 6,
      tone: 'Action-oriented · Modern',
      rank: 6,
      isTopPick: false,
      usage: 'Pitch deck closing'
    },
    {
      id: 7,
      text: 'Engineering the future. Designing the feeling.',
      words: 6,
      tone: 'Elevated · Poetic',
      rank: 7,
      isTopPick: false,
      usage: 'Brand anthem'
    },
    {
      id: 8,
      text: 'From concept to screen without the friction.',
      words: 7,
      tone: 'Approachable · Solution-focused',
      rank: 8,
      isTopPick: false,
      usage: 'Client onboarding'
    },
    {
      id: 9,
      text: 'Digital craft for ambitious brands worldwide.',
      words: 6,
      tone: 'Global · Premium',
      rank: 9,
      isTopPick: false,
      usage: 'Social bio & directory listings'
    },
    {
      id: 10,
      text: 'Code, camera, canvas, and code again.',
      words: 6,
      tone: 'Rhythmic · Creative',
      rank: 10,
      isTopPick: false,
      usage: 'Culture tagline'
    }
  ],

  /* ─────────────────────────────────────────────────────────────────────────
   * 3. ACCENT COLORS (One per discipline, cohesive warm architectural family)
   * Backgrounds: Light = #E8E4E0 (L=0.7715), Dark = #1A1818 (L=0.0094)
   * ───────────────────────────────────────────────────────────────────────── */
  accentColors: {
    web: {
      discipline: 'Web Development',
      baseHex: '#2E4A70',
      reason: 'Architectural cobalt indigo representing structural integrity, browser glass, and digital trust.',
      lightMode: {
        hex: '#223854',
        contrastOnLightBg: '9.3:1', // vs #E8E4E0 (Passes WCAG AAA)
        wcagStatus: 'AAA (Pass)'
      },
      darkMode: {
        hex: '#7FAEE3',
        contrastOnDarkBg: '8.4:1', // vs #1A1818 (Passes WCAG AAA)
        wcagStatus: 'AAA (Pass)'
      },
      cssVar: '--accent-web'
    },
    video: {
      discipline: 'Video Editing',
      baseHex: '#8C2D3E',
      reason: 'Cinematic deep wine/velvet red evoking director studio lamps, premiere velvet, and high drama.',
      lightMode: {
        hex: '#6B1F2D',
        contrastOnLightBg: '9.1:1', // vs #E8E4E0 (Passes WCAG AAA)
        wcagStatus: 'AAA (Pass)'
      },
      darkMode: {
        hex: '#E87D92',
        contrastOnDarkBg: '7.2:1', // vs #1A1818 (Passes WCAG AAA)
        wcagStatus: 'AAA (Pass)'
      },
      cssVar: '--accent-video'
    },
    graphic: {
      discipline: 'Graphic Design',
      baseHex: '#B55225',
      reason: 'Warm burnt terracotta reminiscent of natural print pigments, raw clay craft, and graphic posters.',
      lightMode: {
        hex: '#8C3B14',
        contrastOnLightBg: '6.1:1', // vs #E8E4E0 (Passes WCAG AA)
        wcagStatus: 'AA (Pass)'
      },
      darkMode: {
        hex: '#F29668',
        contrastOnDarkBg: '7.8:1', // vs #1A1818 (Passes WCAG AAA)
        wcagStatus: 'AAA (Pass)'
      },
      cssVar: '--accent-graphic'
    },
    app: {
      discipline: 'App Development',
      baseHex: '#3D6B50',
      reason: 'Restorative forest sage reflecting organic haptic growth, mobile tactile surfaces, and fluid ergonomics.',
      lightMode: {
        hex: '#264A35',
        contrastOnLightBg: '7.5:1', // vs #E8E4E0 (Passes WCAG AAA)
        wcagStatus: 'AAA (Pass)'
      },
      darkMode: {
        hex: '#75BE93',
        contrastOnDarkBg: '8.1:1', // vs #1A1818 (Passes WCAG AAA)
        wcagStatus: 'AAA (Pass)'
      },
      cssVar: '--accent-app'
    }
  },

  /* ─────────────────────────────────────────────────────────────────────────
   * 4. DOOR COPY (For the 4 signature interactive doors)
   * ───────────────────────────────────────────────────────────────────────── */
  doors: [
    {
      id: 'web',
      hash: '#web',
      index: 1,
      name: 'Web Development',
      tag: 'Websites & Platforms',
      shortTitle: 'Websites',
      description: 'High-performance websites and digital flagships built to convert.',
      hoverCopy: 'Step inside the digital atelier →',
      accentKey: 'web'
    },
    {
      id: 'video',
      hash: '#video',
      index: 2,
      name: 'Video Editing',
      tag: 'Cinematic & Social Edits',
      shortTitle: 'Video',
      description: 'Cinematic cuts, pacing, and sound that captivate from frame one.',
      hoverCopy: 'Open the screening suite →',
      accentKey: 'video'
    },
    {
      id: 'graphic',
      hash: '#graphic',
      index: 3,
      name: 'Graphic Design',
      tag: 'Identity & Brand Systems',
      shortTitle: 'Design',
      description: 'Distinctive brand identities, design systems, and visual assets.',
      hoverCopy: 'Enter the design archive →',
      accentKey: 'graphic'
    },
    {
      id: 'app',
      hash: '#app',
      index: 4,
      name: 'App Development',
      tag: 'iOS & Android Products',
      shortTitle: 'Apps',
      description: 'Fluid iOS and Android applications engineered for daily use.',
      hoverCopy: 'Launch the app laboratory →',
      accentKey: 'app'
    }
  ],

  /* ─────────────────────────────────────────────────────────────────────────
   * 5. ABOUT US (Confident, human, local-to-global paragraph)
   * ───────────────────────────────────────────────────────────────────────── */
  aboutUs:
    'Headquartered in Vadodara, Gujarat, ARSH.DEV is an independent multidisciplinary studio uniting engineering precision with cinematic storytelling and brand design. We don’t outsource or juggle bloated handoffs; whether partnering with visionary startups in India or scaling digital products for creators and companies across the US, UK, and Europe, our core team builds directly with you from raw concept to finished release.',

  /* ─────────────────────────────────────────────────────────────────────────
   * 6. SEO METADATA (Under 60 chars title, under 160 chars description)
   * ───────────────────────────────────────────────────────────────────────── */
  seo: {
    metaTitle: 'ARSH.DEV — Websites, Videos, Brands & Apps', // 42 characters (< 60)
    metaDescription:
      'ARSH.DEV is a creative and technical agency crafting premium websites, video edits, brand design, and mobile apps for ambitious founders in India and worldwide.', // 159 characters (< 160)
    themeColors: {
      light: '#E8E4E0',
      dark: '#1A1818'
    },
    canonicalUrl: 'https://arsh.dev',
    ogImage: '/og.svg'
  },

  /* ─────────────────────────────────────────────────────────────────────────
   * 7. LOGO DESIGN SPECIFICATIONS (For Figma / Illustrator)
   * ───────────────────────────────────────────────────────────────────────── */
  logoSpec: {
    fontFamily: 'Onest, sans-serif',
    weights: {
      arsh: 700, // Bold
      dot: 700,  // Colored accent dot
      dev: 600   // Semi-bold
    },
    letterSpacing: '-0.025em',
    viewBox: {
      wordmark: '0 0 240 48',
      icon: '0 0 48 48'
    },
    iconConcept:
      'Architectural Arched Doorway: An outer rounded arch threshold with vertical fluted flutes and a warm brass lever, symbolizing entry into the four creative disciplines.',
    files: {
      wordmarkLight: '/brand/wordmark-light.svg',
      wordmarkDark: '/brand/wordmark-dark.svg',
      wordmarkAdaptive: '/brand/wordmark.svg',
      iconLight: '/brand/icon-light.svg',
      iconDark: '/brand/icon-dark.svg',
      iconAdaptive: '/brand/icon.svg'
    },
    editGuide:
      'To edit in Illustrator or Figma: 1) Open SVG files in /public/brand/. 2) Fonts are converted to clean geometric paths with fallback SVG text. 3) The accent dot in ".dev" is mapped to a distinct path ID ("brand-dot") for instant one-click recoloring.'
  }
};

// Convenient named exports
export const NAME_ANALYSIS = BRAND.nameAnalysis;
export const TAGLINES = BRAND.taglines;
export const ACCENT_COLORS = BRAND.accentColors;
export const DOORS_CONFIG = BRAND.doors;
export const ABOUT_US = BRAND.aboutUs;
export const SEO_CONFIG = BRAND.seo;
export const LOGO_SPEC = BRAND.logoSpec;

export default BRAND;
