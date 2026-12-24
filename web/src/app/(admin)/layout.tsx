import type { Metadata } from "next";
import { Suspense } from "react";
import "./admin.css";

export const metadata: Metadata = { title: "Vivid View CMS", robots: { index: false, follow: false } };

/** Root of the CMS (separate from the public site's layout in app/(site)). */
export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Suspense fallback={null}>{children}</Suspense>
      </body>
    </html>
  );
}
