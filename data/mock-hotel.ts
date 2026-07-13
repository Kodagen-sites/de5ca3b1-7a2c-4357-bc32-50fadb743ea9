// Static brand fallback for pre-auth admin surfaces (login page) that render
// before any DB round-trip. Neutral starter values — a build agent overwrites
// these with the real brand at scaffold time.
export const mockHotelConfig = {
  businessName: "Starter CRM",
  tagline: "Run your client work in one place",
  hero: {
    backgroundImage: "",
  },
  theme: {
    primaryColor: "#4f46e5", // indigo-600
    secondaryColor: "#f1f5f9", // slate-100
    accentColor: "#6366f1", // indigo-500
    fontHeading: "system-ui, sans-serif",
    fontBody: "system-ui, sans-serif",
  },
};

export type MockConfig = typeof mockHotelConfig;
