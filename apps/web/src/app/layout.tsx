import type { Metadata } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { FirebaseAnalytics } from "@/components/firebase-analytics";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_URL ?? "http://localhost:3000"),
  title: {
    default: "DevHandoff — Your tests check logic. This checks the design.",
    template: "%s · DevHandoff",
  },
  description:
    "Catch design-to-code drift between Figma and live pages. Export a frame snapshot once, inspect differences in the browser, and check pull requests in CI.",
  openGraph: {
    title: "DevHandoff — Your tests check logic. This checks the design.",
    description:
      "Catch spacing, typography, color, radius, and shadow drift between Figma and your live front end.",
    type: "website",
    siteName: "DevHandoff",
  },
};

const themeInitScript = `
(function () {
  try {
    var stored = localStorage.getItem("dh-theme");
    if (stored === "dark" || stored === "light") {
      document.documentElement.dataset.theme = stored;
    } else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
      document.documentElement.dataset.theme = "dark";
    } else {
      document.documentElement.dataset.theme = "light";
    }
  } catch (e) {
    document.documentElement.dataset.theme = "light";
  }
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-screen flex-col antialiased">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <SiteHeader />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <SiteFooter />
        <FirebaseAnalytics />
      </body>
    </html>
  );
}
