// Sign-in screen data. Provider marks use the providers' own brand colours, which, like company
// logo colours, live in data rather than in components.

export const providerColors = {
  google: { blue: "#4285F4", green: "#34A853", yellow: "#FBBC05", red: "#EA4335" },
  microsoft: { red: "#F25022", green: "#7FBA00", blue: "#00A4EF", yellow: "#FFB900" },
} as const

/** Pre-filled so the demo can be entered in one click. Never sent anywhere. */
export const demoCredentials = { email: "rhea@loomhaus.io", password: "loomhaus2026" }

export const loginStats = [
  { value: "4,200+", label: "sales teams" },
  { value: "6 hrs", label: "saved per rep, weekly" },
  { value: "SOC 2", label: "Type II & GDPR" },
] as const
