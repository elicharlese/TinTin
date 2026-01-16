import type React from "react"
import "./globals.css"
import { Quicksand } from "next/font/google"
import { ThemeProvider } from "@/components/theme-provider"
import { AuthProvider } from "@/hooks/use-auth"
import { Toaster } from "@/components/ui/toaster"
import { WalletProviders } from "@/components/wallet-providers"

const quicksand = Quicksand({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-quicksand",
})

export const metadata = {
  title: {
    default: "TinTin - Smart Financial Tracker",
    template: "%s | TinTin"
  },
  description: "Track your finances with TinTin's intelligent dashboard. Manage budgets, investments, and transactions with ease. Your personal financial assistant for smarter money management.",
  keywords: ["finance", "budgeting", "investment", "money management", "financial tracker", "personal finance"],
  authors: [{ name: "Elias Estrada", email: "elicharles.e@gmail.com" }],
  creator: "Elias Estrada",
  publisher: "TinTin",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL("https://tintin.vercel.app"),
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [
      { url: "/favicon-light.svg", type: "image/svg+xml", media: "(prefers-color-scheme: light)" },
      { url: "/favicon-dark.svg", type: "image/svg+xml", media: "(prefers-color-scheme: dark)" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  manifest: "/site.webmanifest",
  openGraph: {
    title: "TinTin - Smart Financial Tracker",
    description: "Track your finances with TinTin's intelligent dashboard. Manage budgets, investments, and transactions with ease.",
    url: "https://tintin.vercel.app",
    siteName: "TinTin",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "TinTin - Smart Financial Tracker",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "TinTin - Smart Financial Tracker",
    description: "Track your finances with TinTin's intelligent dashboard. Manage budgets, investments, and transactions with ease.",
    creator: "@elicharlese",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: "your-google-verification-code",
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${quicksand.variable} bg-background`} suppressHydrationWarning>
      <body className="min-h-screen bg-background font-quicksand antialiased financial-cascade" suppressHydrationWarning>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <WalletProviders>
            <AuthProvider>
              {children}
              <Toaster />
            </AuthProvider>
          </WalletProviders>
        </ThemeProvider>
      </body>
    </html>
  )
}

