import '@/app/globals.css'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Mathpedia - AI-Powered Math Teaching Platform',
  description: 'AI-powered interactive math teaching platform for educators',
  icons: {
    icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>📚</text></svg>"
  }
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="font-sogang antialiased">{children}</body>
    </html>
  )
}   