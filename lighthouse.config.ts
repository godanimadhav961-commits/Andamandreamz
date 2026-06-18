/** Lighthouse performance targets for public pages (claim-ready acceptance). */
export const LighthouseTargets = {
  performance: 85,
  accessibility: 90,
  bestPractices: 90,
  seo: 90,
  /** First Contentful Paint threshold in ms */
  fcp: 1800,
  /** Largest Contentful Paint threshold in ms */
  lcp: 2500,
  /** Total Blocking Time threshold in ms */
  tbt: 200,
  /** Cumulative Layout Shift threshold */
  cls: 0.1,
} as const;

export const LighthousePublicRoutes = [
  "/",
  "/ferry",
  "/rentals",
  "/about",
  "/contact",
  "/dream-trip",
] as const;
