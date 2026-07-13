import type { Metadata } from "next";
import { siteConfig } from "@/content/site-config";

export const metadata: Metadata = {
  title: `Privacy Policy — ${siteConfig.company.name}`,
  description: `How ${siteConfig.company.name} collects, uses, and protects your data.`,
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="text-3xl font-semibold">Privacy Policy</h1>
      <div className="mt-8 space-y-6 text-sm leading-relaxed text-muted-foreground">
        <p>
          {siteConfig.company.name} (&quot;we&quot;, &quot;us&quot;) respects your privacy. This
          policy explains what personal data we collect, why we collect it, and how we handle it.
        </p>
        <h2 className="text-lg font-medium text-foreground">Data we collect</h2>
        <p>
          Account details you provide (such as name and email address), records you create while
          using the application, and technical data required to operate the service (such as log
          and session information).
        </p>
        <h2 className="text-lg font-medium text-foreground">How we use it</h2>
        <p>
          To provide and secure the service, to communicate with you about your account, and to
          meet our legal obligations. We do not sell your personal data.
        </p>
        <h2 className="text-lg font-medium text-foreground">Data retention &amp; your rights</h2>
        <p>
          We keep personal data only as long as needed for the purposes above. You may request
          access to, correction of, or deletion of your personal data at any time.
        </p>
        <h2 className="text-lg font-medium text-foreground">Contact</h2>
        <p>
          Questions about this policy: {siteConfig.company.email || "contact us via the site"}.
        </p>
      </div>
    </main>
  );
}
