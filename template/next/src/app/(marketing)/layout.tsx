import type { Metadata } from "next";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: {
    default: "[APP NAME]",
    template: "%s | [APP NAME]",
  },
  description: "[ONE-LINE DESCRIPTION]",
};

/**
 * The public shell: header, skip link, footer.
 *
 * The skip link is not decoration. A keyboard visitor's first Tab is otherwise
 * spent walking the header nav before reaching the page — on a page whose main
 * content is one scroll away, that is the whole navigation cost paid twice.
 */
export default function MarketingLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <a
        href="#main"
        className="tap-target sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-100 focus:rounded-md focus:bg-primary focus:px-4 focus:text-body-sm focus:font-semibold focus:text-on-primary"
      >
        Skip to main content
      </a>
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
    </>
  );
}
