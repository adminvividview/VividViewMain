import type { Metadata } from "next";
import "./(site)/globals.css";
import { NotFoundPage } from "@/components/NotFoundPage";
import { SiteShell } from "@/components/SiteShell";

export const metadata: Metadata = { title: "Page not found - The Vivid View", robots: { index: false } };

/** Any address that matches no route (and unknown project/blog addresses, see src/proxy.ts). */
export default function GlobalNotFound() {
  return (
    <SiteShell>
      <NotFoundPage />
    </SiteShell>
  );
}
