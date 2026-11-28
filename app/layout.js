// app/layout.js
import './globals.css'
import { Toaster } from 'react-hot-toast'
import Providers from '@/components/Providers'
import ThemeProvider from '@/components/ui/ThemeProvider'

const siteUrl = process.env.NEXTAUTH_URL || 'https://md-mamunur-rashid-portfolio.vercel.app'

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Md Mamunur Rashid | Software Engineer & Portfolio',
    template: '%s | Md Mamunur Rashid',
  },
  description:
    'Software Engineer, Salesforce Admin & Developer, Full-Stack Web, Mobile & Desktop App Developer with 3+ years of experience building scalable digital solutions.',
  keywords: [
    'Md Mamunur Rashid',
    'Software Engineer',
    'Salesforce Developer',
    'Salesforce Admin',
    'Full-Stack Developer',
    'Frontend Developer',
    'Next.js',
    'React',
    'WordPress Expert',
    'Portfolio',
  ],
  authors: [{ name: 'Md Mamunur Rashid' }],
  openGraph: {
    title: 'Md Mamunur Rashid | Software Engineer',
    description:
      'Software Engineer | Salesforce Admin & Developer | Full-Stack & WordPress Expert',
    url: siteUrl,
    siteName: 'Md Mamunur Rashid Portfolio',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Md Mamunur Rashid | Software Engineer',
    description:
      'Software Engineer | Salesforce Admin & Developer | Full-Stack & WordPress Expert',
  },
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <Providers>
            {children}
            <Toaster
              position="top-right"
              toastOptions={{
                style: {
                  background: 'var(--card-bg)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-color)',
                },
              }}
            />
          </Providers>
        </ThemeProvider>
      </body>
    </html>
  )
}
