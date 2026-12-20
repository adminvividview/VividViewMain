import Script from "next/script";
import { Suspense, type ReactNode } from "react";
import { FloatingNav } from "@/components/FloatingNav";
import { SettingsProvider } from "@/components/Settings";
import { SiteFooter } from "@/components/SiteFooter";
import { SmoothScroll } from "@/components/SmoothScroll";
import { site } from "@/content/site";
import { getPage } from "@/lib/cms";

/** <html> of every public page: shared by the root layout and the global 404 page. */
export async function SiteShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>
        <SettingsProvider value={await getPage("settings")}>
          <SmoothScroll>
            {children}
            <SiteFooter />
            {/* Reads the current URL, which is unknown while Next prebuilds the [slug] shells. */}
            <Suspense fallback={null}>
              <FloatingNav />
            </Suspense>
          </SmoothScroll>
        </SettingsProvider>
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${site.gaId}`} strategy="afterInteractive" />
        <Script id="gtag" strategy="afterInteractive">
          {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${site.gaId}');`}
        </Script>
      </body>
    </html>
  );
}
