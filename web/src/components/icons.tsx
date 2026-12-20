// Material Icons (filled) used by the Framer footer, plus social marks.
type P = { className?: string };
const Svg = ({ d, className }: { d: string } & P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden><path d={d} /></svg>
);
export const FlareIcon = (p: P) => <Svg {...p} d="M7 11H1v2h6v-2zm2.17-3.24L7.05 5.64 5.64 7.05l2.12 2.12 1.41-1.41zM13 1h-2v6h2V1zm5.36 6.05-1.41-1.41-2.12 2.12 1.41 1.41 2.12-2.12zM17 11v2h6v-2h-6zm-5-2c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3zm2.83 7.24 2.12 2.12 1.41-1.41-2.12-2.12-1.41 1.41zm-9.19.71 1.41 1.41 2.12-2.12-1.41-1.41-2.12 2.12zM11 23h2v-6h-2v6z" />;
export const CallIcon = (p: P) => <Svg {...p} d="M20.01 15.38c-1.23 0-2.42-.2-3.53-.56a.977.977 0 0 0-1.01.24l-1.57 1.97c-2.83-1.35-5.48-3.9-6.89-6.83l1.95-1.66c.27-.28.35-.67.24-1.02-.37-1.11-.56-2.3-.56-3.53 0-.54-.45-.99-.99-.99H4.19C3.65 3 3 3.24 3 3.99 3 13.28 10.73 21 20.01 21c.71 0 .99-.63.99-1.18v-3.45c0-.54-.45-.99-.99-.99z" />;
export const EmailIcon = (p: P) => <Svg {...p} d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z" />;
export const LocationIcon = (p: P) => <Svg {...p} d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />;

export const InstagramIcon = ({ className }: P) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className={className} aria-hidden>
    <rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.4" cy="6.6" r="0.6" fill="currentColor" />
  </svg>
);
export const FacebookIcon = ({ className }: P) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden>
    <rect x="3" y="3" width="18" height="18" rx="3" fill="currentColor" />
    <path fill="var(--color-lime)" d="M15.5 8.2H14c-.6 0-1 .4-1 1v1.6h2.5l-.4 2.5H13V21h-2.6v-7.7H8.6v-2.5h1.8V8.9c0-1.9 1.2-3.3 3.2-3.3h1.9v2.6z" />
  </svg>
);
export const LinkedInIcon = ({ className }: P) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden>
    <rect x="3" y="3" width="18" height="18" rx="3" fill="currentColor" />
    <g fill="var(--color-lime)"><circle cx="8.2" cy="7.8" r="1.4" /><rect x="7" y="10" width="2.4" height="7.5" />
    <path d="M11.2 10h2.3v1.1c.4-.7 1.3-1.3 2.6-1.3 2.2 0 2.8 1.4 2.8 3.4v4.3h-2.4v-3.8c0-.9-.2-1.7-1.2-1.7s-1.7.7-1.7 1.8v3.7h-2.4z" /></g>
  </svg>
);

/** Material "ArrowBack"; Framer rotates it 135° to point up-right. */
export const ArrowBackIcon = (p: P) => <Svg {...p} d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" />;
