// app/sitemap.js
export default function sitemap() {
  const baseUrl = process.env.NEXTAUTH_URL || 'https://md-mamunur-rashid-portfolio.vercel.app'
  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1,
    },
  ]
}
