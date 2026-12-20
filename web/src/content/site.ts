// Global chrome as found on the live site (see ../website-analysis/website-structure.md).
export const site = {
  name: "The Vivid View",
  url: "https://thevividview.in",
  gaId: "G-689NR3CEN6",
  logo: "https://framerusercontent.com/images/2gAAyVbI2Y7gBWNO6ztH91fY2w.png",
  nav: [
    { label: "our work", href: "/our-work" },
    { label: "who are we ?", href: "/who-are-we" },
    { label: "our services", href: "/our-services" },
    { label: "let's talk", href: "/lets-talk" },
  ],
  cta: { label: "Hire Us", href: "/lets-talk" },
  contact: {
    email: "contact@thevividview.in",
    phone: "+91 90002 19712",
    phoneHref: "tel:+919000219712",
    whatsapp: "https://api.whatsapp.com/send?phone=919000219712",
    address: "1st Floor, Galton Centre, Vittal Rao Nagar, Hyderabad",
    mapsUrl: "https://maps.app.goo.gl/dDe7CKuKDiWVDAon6",
  },
  social: [
    { label: "Instagram", href: "https://instagram.com/thevividview.in" },
    { label: "Facebook", href: "https://facebook.com/thevividview.in" },
    { label: "LinkedIn", href: "https://in.linkedin.com/company/thevividview" },
  ],
  // Breakpoints of the Framer site
  breakpoints: { tablet: 810, desktop: 1200, wide: 1440 },
} as const;
