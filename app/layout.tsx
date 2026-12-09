import type { Metadata } from "next";
import { Archivo_Black, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta-sans",
  subsets: ["latin"],
  display: "swap",
});
const archivoBlack = Archivo_Black({
  variable: "--font-display",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "CitiCho",
  description:
    "Rencanakan tenggat dan pantau beban kerja pribadi maupun tim bersama CitiCho.",
  icons: { icon: { url: "/citicho-icon.svg", type: "image/svg+xml" } },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${archivoBlack.variable} h-full antialiased`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try {
          const root = document.documentElement;
          root.dataset.theme = localStorage.getItem('citicho-theme') === 'dark' ? 'dark' : 'light';
          root.lang = localStorage.getItem('citicho-language') === 'en' ? 'en' : 'id';
        } catch {}`,
          }}
        />
      </head>
      <body className="flex min-h-full flex-col overflow-x-clip">{children}</body>
    </html>
  );
}
