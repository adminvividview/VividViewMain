/**
 * DEMO posts for the homepage Instagram block: artwork drawn in code, not real posts.
 * Every tile opens the Instagram profile (address: CMS > Settings). Replace with a real feed later.
 */
export type DemoPost = {
  id: string;
  /** Lines of the artwork's text; at most 10 letters each so they fit the tile. */
  lines: string[];
  shape: "clover" | "burst" | "gear" | "flower" | "play" | "eye";
  kind: "photo" | "reel" | "carousel";
  /** Theme colours (globals.css): tile, shape and text. */
  bg: string;
  art: string;
  text: string;
};

const forest = "var(--color-forest)", lime = "var(--color-lime)", sun = "var(--color-sun)", crimson = "var(--color-crimson)", white = "#fff";

export const DEMO_POSTS: DemoPost[] = [
  { id: "branding", lines: ["Branding"], shape: "clover", kind: "carousel", bg: lime, art: forest, text: forest },
  { id: "reels", lines: ["Reels"], shape: "play", kind: "reel", bg: crimson, art: sun, text: sun },
  { id: "websites", lines: ["Websites"], shape: "gear", kind: "photo", bg: white, art: crimson, text: forest },
  { id: "media", lines: ["Media", "production"], shape: "eye", kind: "reel", bg: sun, art: forest, text: forest },
  { id: "marketing", lines: ["Digital", "marketing"], shape: "burst", kind: "carousel", bg: "#0d4a1f", art: lime, text: white },
  { id: "culture", lines: ["Our", "culture"], shape: "flower", kind: "photo", bg: "#c9c6f5", art: crimson, text: forest },
];
