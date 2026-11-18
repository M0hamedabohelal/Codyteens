import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://codeway.edu.eg';

  return {
    rules: [
      {
        userAgent: '*',
        allow: [
          '/',
          '/pricing',
          '/login',
          '/curriculum',
          '/curriculum/unit/*',
          '/curriculum/lesson/*',
          '/programming',
          '/programming/lang/*',
          '/programming/topic/*',
        ],
        disallow: [
          '/admin',
          '/admin/*',
          '/dashboard',
          '/progress',
          '/settings',
          '/api/*',
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
