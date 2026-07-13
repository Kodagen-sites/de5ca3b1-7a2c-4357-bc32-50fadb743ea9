import type { Metadata } from "next";
import { siteConfig } from "@/content/site-config";

export const metadata: Metadata = {
  title: `Terms of Service — ${siteConfig.company.name}`,
  description: `Terms governing your use of ${siteConfig.company.name}.`,
};

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="text-3xl font-semibold">Terms of Service</h1>
      <div className="mt-8 space-y-6 text-sm leading-relaxed text-muted-foreground">
        <p>
          These terms govern your use of the {siteConfig.company.name} application. By creating an
          account or using the service you agree to them.
        </p>
        <h2 className="text-lg font-medium text-foreground">Use of the service</h2>
        <p>
          You are responsible for the accuracy of the information you enter and for keeping your
          login credentials confidential. You may not use the service for unlawful purposes or
          attempt to disrupt its operation.
        </p>
        <h2 className="text-lg font-medium text-foreground">Accounts</h2>
        <p>
          We may suspend accounts that breach these terms. You may close your account at any time;
          data handling on closure is described in the Privacy Policy.
        </p>
        <h2 className="text-lg font-medium text-foreground">Liability</h2>
        <p>
          The service is provided &quot;as is&quot; without warranties of any kind to the extent
          permitted by law.
        </p>
        <h2 className="text-lg font-medium text-foreground">Contact</h2>
        <p>
          Questions about these terms: {siteConfig.company.email || "contact us via the site"}.
        </p>
      </div>
    </main>
  );
}
