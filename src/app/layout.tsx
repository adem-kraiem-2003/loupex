import type { Metadata } from "next";
import { Montserrat, Open_Sans } from "next/font/google";
import "./globals.css";
import { AuthProvider } from './context/AuthProvider';
import { Providers } from './providers';
import ClientLayoutWrapper from './components/ClientLayoutWrapper';

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "600", "700"],  // Réduit de 6 à 3 weights
  preload: true,
  fallback: ['system-ui', 'arial']
});

const openSans = Open_Sans({
  variable: "--font-open-sans",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "700"],  // Réduit de 5 à 2 weights
  preload: true,
  fallback: ['system-ui', 'arial']
});

export const metadata: Metadata = {
  title: "LOUPEX",
  description: "Mode & Style",
  icons: {
    icon: '/loupex.png',
    shortcut: '/loupex.png',
    apple: '/loupex.png',
    other: [
      {
        rel: 'mask-icon',
        url: '/safari-pinned-tab.svg',
      },
    ],
  },
  formatDetection: {
    telephone: false,
  },
  // Optimisations Open Graph
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    url: 'http://localhost:3000',
    title: 'LOUPEX',
    description: 'Mode & Style',
  }
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        {/* Précharger l'image LCP avec imagesrcset pour responsive */}
        <link 
          rel="preload" 
          as="image" 
          href="/loupex-N.jpg" 
          fetchPriority="high"
          imageSrcSet="/_next/image?url=%2Floupex-N.jpg&w=640&q=85 640w, /_next/image?url=%2Floupex-N.jpg&w=750&q=85 750w, /_next/image?url=%2Floupex-N.jpg&w=828&q=85 828w, /_next/image?url=%2Floupex-N.jpg&w=1080&q=85 1080w, /_next/image?url=%2Floupex-N.jpg&w=1200&q=85 1200w, /_next/image?url=%2Floupex-N.jpg&w=1920&q=85 1920w"
          imageSizes="(min-width: 768px) 60vw, 100vw"
        />
        
        {/* Preconnect SEULEMENT aux domaines vraiment utilisés */}
        <link rel="preconnect" href="https://aetpndnekpnoijcatsvi.supabase.co" />
        
        {/* DNS prefetch pour CDN */}
        <link rel="dns-prefetch" href="https://cdn.vercel.com" />
        
        {/* Preload CSS non-bloquant avec onload pattern */}
        <link 
          rel="preload" 
          href="/_next/static/css/app/layout.css" 
          as="style"
        />
      </head>
      <body
        className={`${montserrat.variable} ${openSans.variable} antialiased`}
        suppressHydrationWarning
      >
        <Providers>
          <AuthProvider>
            <ClientLayoutWrapper>
              {children}
            </ClientLayoutWrapper>
          </AuthProvider>
        </Providers>
      </body>
    </html>
  );
}