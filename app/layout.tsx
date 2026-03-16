import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { ClerkProvider } from '@clerk/nextjs'
import { TRPCProvider } from '@/lib/trpc/provider'
import { ServiceWorkerRegistration } from '@/components/service-worker-registration'
import './globals.css'

const _geist = Geist({ subsets: ["latin"] });
const _geistMono = Geist_Mono({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: 'ClaimFlow - Insurance Claims Management',
  description: 'Insurance claims inbox and workflow management for executive assistants',
  generator: 'v0.app',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'ClaimFlow',
  },
  formatDetection: {
    telephone: false,
  },
  openGraph: {
    type: 'website',
    siteName: 'ClaimFlow',
    title: 'ClaimFlow - Insurance Claims Management',
    description: 'Insurance claims inbox and workflow management for executive assistants',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ClaimFlow - Insurance Claims Management',
    description: 'Insurance claims inbox and workflow management for executive assistants',
  },
  icons: {
    icon: [
      { url: '/icons/icon-72x72.jpg', sizes: '72x72', type: 'image/jpeg' },
      { url: '/icons/icon-96x96.jpg', sizes: '96x96', type: 'image/jpeg' },
      { url: '/icons/icon-128x128.jpg', sizes: '128x128', type: 'image/jpeg' },
      { url: '/icons/icon-144x144.jpg', sizes: '144x144', type: 'image/jpeg' },
      { url: '/icons/icon-152x152.jpg', sizes: '152x152', type: 'image/jpeg' },
      { url: '/icons/icon-192x192.jpg', sizes: '192x192', type: 'image/jpeg' },
      { url: '/icons/icon-384x384.jpg', sizes: '384x384', type: 'image/jpeg' },
      { url: '/icons/icon-512x512.jpg', sizes: '512x512', type: 'image/jpeg' },
    ],
    apple: [
      { url: '/icons/icon-152x152.jpg', sizes: '152x152', type: 'image/jpeg' },
      { url: '/icons/icon-192x192.jpg', sizes: '192x192', type: 'image/jpeg' },
    ],
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0a0f1c' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="ClaimFlow" />
      </head>
      <body className="font-sans antialiased">
        <ClerkProvider>
          <TRPCProvider>
            {children}
          </TRPCProvider>
          <ServiceWorkerRegistration />
          <Analytics />
        </ClerkProvider>
      </body>
    </html>
  )
}
