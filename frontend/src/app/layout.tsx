import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import styles from "./layout.module.scss";
import "@/styles/globals.scss";
import "react-toastify/dist/ReactToastify.css";
import "react-tooltip/dist/react-tooltip.css";
import { LayoutContent } from "./layout-content";

const outfit = Outfit({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-outfit",
});

export const metadata: Metadata = {
  title: "Quiz Show",
  description: "Quiz Show",
};

const themeInitScript = `
(() => {
  try {
    const key = "quiz-show-theme";
    const stored = window.localStorage.getItem(key);
    const theme =
      stored === "light" || stored === "dark"
        ? stored
        : (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
  } catch (_) {
    // no-op: fall back to CSS defaults / system preference
  }
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className={`${outfit.className} ${outfit.variable}`}>
        <div className={styles.contentBackground} aria-hidden="true"></div>
        <main className={styles.mainWrapper}>
          <LayoutContent>{children}</LayoutContent>
        </main>
      </body>
    </html>
  );
}
