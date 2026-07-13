// ============================================================
// content/site-config.ts — single source of truth for brand + copy.
//
// Web-app starter edition: neutral placeholder brand ("App Starter").
// A build agent rewrites the values (never the shape) at scaffold time.
// Shared components (Footer, SEOHead, public-journal, account links)
// import this as `@/content/site-config`.
// ============================================================

export const siteConfig = {
  // -- Brand identity ---------------------------------------------
  company: {
    name: "App Starter",
    tagline: "Run your client work in one place",
    description: "A clean, login-first workspace for contacts, deals, and activities.",
    email: "hello@example.com",
    phone: "",
    location: "",
  },

  brand: {
    primary: "#4f46e5", // indigo-600
    accent: "#6366f1", // indigo-500
    bg: "#f8fafc", // slate-50
  },

  typography: {
    display: "system-ui, sans-serif",
    body: "system-ui, sans-serif",
    mono: "ui-monospace, monospace",
  },

  // -- SEO + meta + sitemap ---------------------------------------
  seo: {
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "",
    locale: "en_US",
    htmlLang: "en",
    defaultTitle: "App Starter — Run your client work in one place",
    defaultDescription: "A clean, login-first workspace for contacts, deals, and activities.",
    defaultOgImage: "/og-default.png",
    twitterHandle: null as string | null,
    noindexPaths: ["/account", "/admin", "/auth", "/api"],
    googleSiteVerification: "",
    structuredData: {
      businessType: null as string | null,
      address: {
        streetAddress: "",
        addressLocality: "",
        addressRegion: "",
        postalCode: "",
        addressCountry: "",
      },
      hours: [] as Array<{ days: string[]; opens: string; closes: string }>,
      priceRange: "",
      geo: null as { latitude: number; longitude: number } | null,
      rating: null as { ratingValue: number; reviewCount: number } | null,
      starRating: null as number | null,
      amenities: [] as string[],
      cuisine: [] as string[],
    },
  },

  // -- Social profiles --------------------------------------------
  socials: {} as Record<string, string | undefined | null>,

  // -- Hero (unused by the login-first starter; kept for contract) --
  hero: {
    h1: [{ text: "App Starter", accent: false }] as Array<{ text: string; accent: boolean }>,
  },

  tagline: "Run your client work in one place",

  // -- Services (Footer link columns read name + slug) -------------
  servicesHeading: "What we do",
  services: [] as Array<{
    name: string;
    slug: string;
    description: string;
    highlights?: string[];
  }>,

  // -- Commerce / content collections (public read layers fall back
  //    to these when the DB has no rows) ---------------------------
  products: [] as Array<{ slug: string; name?: string }>,
  journal: [] as Array<{
    slug: string;
    title: string;
    excerpt: string;
    imageUrl: string;
    date: string;
    authorName?: string;
    content?: string;
    publishedAt?: string;
  }>,

  // -- Misc contract fields (neutral) ------------------------------
  rooms: [] as Array<Record<string, unknown>>,
  locations: [] as Array<Record<string, unknown>>,
  gallery: [] as Array<{ src: string; alt: string; caption?: string }>,
  whyUs: { heading: "", items: [] as Array<{ title: string; description: string }> },
  process: [] as Array<{ step: number; title: string; description: string }>,
  aboutHeading: "",
  aboutStory: "",
  manifesto: "",
  values: [] as Array<{ title: string; description: string }>,
  work: [] as Array<{ title: string; client: string; service: string; result: string }>,
  stats: [] as Array<{ value: string; label: string }>,
  features: [] as Array<{ title: string; description: string }>,
  sectionThemeWord: "",
  narrative: [] as Array<{ speaker: string; text: string }>,
  cta: { primary: "Sign in", secondary: "Learn more" },
  ctaBlock: { heading: "", description: "" },
  trustBar: [] as string[],

  // -- Web-app wiring ----------------------------------------------
  // Customer accounts are handled by the admin auth lane; the marketing
  // AccountAuthLinks component checks this flag.
  authStrategy: "admin-only",
  // Engine + admin sidebar module for this baseline.
  engine: "crm",
  adminModule: "crm",
  // Admin vocabulary overrides — lib/industry-labels.ts merges these over
  // its defaults. Tailor the sidebar/page nouns per industry, e.g.
  //   { contacts: "Clients", deals: "Cases", inquiries: "Leads" }
  adminLabels: {} as Record<string, string>,
  footerVariant: "FT5",
};

export type SiteConfigContent = typeof siteConfig;
