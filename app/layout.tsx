import type { Metadata } from 'next'
import { Providers } from './providers'
import '../globals.css'

export const metadata: Metadata = {
  title: 'Heritage AI - Preserve Your Culture',
  description: 'A cultural preservation app that uses AI to translate dialects, explain cultural slang, and archive ancestral stories',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <script src="https://cdn.tailwindcss.com"></script>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
        <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Playfair+Display:wght@700&display=swap" rel="stylesheet" />
      </head>
      <body className="bg-amber-50 text-slate-900">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  )
}
