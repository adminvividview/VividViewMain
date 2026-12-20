"use client";
import { createContext, useContext, type ReactNode } from "react";
import { CONTENT, type Content } from "@/content/site-content";

export type SiteSettings = Content["settings"];
const Ctx = createContext<SiteSettings>(CONTENT.settings);

/** Site-wide settings from the CMS, loaded once in the root layout. */
export const SettingsProvider = ({ value, children }: { value: SiteSettings; children: ReactNode }) => <Ctx value={value}>{children}</Ctx>;
export const useSettings = () => useContext(Ctx);

const ICONS: Record<string, string> = {
  work: "/lottie/a82155c3_jbmPwNMncv.json",
  people: "/lottie/17f5fa5b_JEVEh6E2Dq.json",
  services: "/lottie/800cd763_8XEosrh9ft.json",
  blogs: "/lottie/85a07f72_BsUlO0pVuA.json",
  talk: "/lottie/07ac3d6e_218xaUlCeR.json",
};
export const menuIcon = (icon: string) => ICONS[icon] ?? ICONS.work;
