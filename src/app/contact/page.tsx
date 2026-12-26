import type { Metadata } from "next";
import { Suspense } from "react";
import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { ContactForm } from "@/components/contact/contact-form";
import { loadHomepageContent } from "@/lib/cms/load-homepage";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Connect with Aestra Jets for crew sourcing, enterprise setup, verification enquiries, or our company brochure.",
};

export default async function ContactPage() {
  const c = await loadHomepageContent(false);

  return (
    <div className="min-h-screen flex flex-col bg-forest-deep">
      <PublicHeader navLinks={c.pages.navigation.headerLinks} />
      <main className="flex-1 py-12 sm:py-16 lg:py-20">
        <Suspense
          fallback={
            <div className="max-w-6xl mx-auto px-5 sm:px-8 text-sm text-ivory-muted">
              Loading...
            </div>
          }
        >
          <ContactForm copy={c.pages.contact} />
        </Suspense>
      </main>
      <PublicFooter footerContent={c.footer} navConfig={c.pages.navigation} />
    </div>
  );
}
