// ============================================================
// lib/industry-labels.ts — per-industry admin vocabulary.
//
// Port of the omni-admin "IndustryContext" idea as build-time config:
// instead of a runtime industry switcher, each build tailors the admin's
// nouns by setting `adminLabels` in content/site-config.ts, e.g.
//
//   adminLabels: { contacts: "Clients", deals: "Cases", inquiries: "Leads" }
//
// Consumed by the admin sidebar, topbar search placeholder, and page
// headers. Every key has a sensible default, so an empty adminLabels
// object (the starter default) yields a normal CRM admin.
// ============================================================

import { siteConfig } from "@/content/site-config";

export interface AdminLabels {
  // Overview
  dashboard: string;
  // CRM engine
  contacts: string;
  deals: string;
  pipeline: string;
  activities: string;
  proposals: string;
  // Catalog engine
  products: string;
  categories: string;
  orders: string;
  inventory: string;
  // Booking engine
  bookings: string;
  rooms: string;
  fleet: string;
  services: string;
  events: string;
  security: string;
  // Tickets engine
  eventsManage: string;
  registrations: string;
  supportTickets: string;
  schedules: string;
  // Universal
  inquiries: string;
  transactions: string;
  reports: string;
  content: string;
  media: string;
  testimonials: string;
  journal: string;
  integrations: string;
  settings: string;
  team: string;
  // Topbar
  searchPlaceholder: string;
}

export const DEFAULT_ADMIN_LABELS: AdminLabels = {
  dashboard: "Dashboard",
  contacts: "Contacts",
  deals: "Deals",
  pipeline: "Pipeline",
  activities: "Activities",
  proposals: "Proposals",
  products: "Products",
  categories: "Categories",
  orders: "Orders",
  inventory: "Inventory",
  bookings: "Bookings",
  rooms: "Rooms",
  fleet: "Fleet",
  services: "Services",
  events: "Events",
  security: "Security",
  eventsManage: "Events",
  registrations: "Registrations",
  supportTickets: "Support Tickets",
  schedules: "Schedules",
  inquiries: "Inquiries",
  transactions: "Transactions",
  reports: "Reports",
  content: "Content",
  media: "Media",
  testimonials: "Testimonials",
  journal: "Journal",
  integrations: "Integrations",
  settings: "Settings",
  team: "Team",
  searchPlaceholder: "Search contacts, deals, inquiries…",
};

/** Defaults merged with the build's site-config overrides. */
export function getAdminLabels(): AdminLabels {
  const overrides =
    ((siteConfig as { adminLabels?: Partial<AdminLabels> }).adminLabels ?? {}) as Partial<AdminLabels>;
  return { ...DEFAULT_ADMIN_LABELS, ...overrides };
}

export default getAdminLabels;
