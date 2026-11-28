import localFont from "next/font/local";

/**
 * ONE FAMILY, both scripts: Cairo (variable, 200-1000). It is the face the
 * company profile, services deck and ads use, so the website now matches the
 * rest of the brand. Self-hosted from assets/fonts, so the build needs no
 * network and the browser never contacts Google.
 */
export const cairo = localFont({
  src: "../assets/fonts/Cairo.woff2",
  weight: "200 1000",
  display: "swap",
  variable: "--font-cairo",
});

export const fontVars = cairo.variable;
