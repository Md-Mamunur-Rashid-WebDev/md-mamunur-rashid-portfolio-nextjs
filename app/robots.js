// app/robots.js
export default function robots() {
  const baseUrl = process.env.NEXTAUTH_URL || 'https://md-mamunur-rashid-portfolio.vercel.app'
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/dashboard', '/dashboard/', '/api/', '/login'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  }
}
