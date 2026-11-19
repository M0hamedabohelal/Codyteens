import { MetadataRoute } from 'next';
import { mockUnits } from '@/features/curriculum/data/mockCurriculum';
import { mockProgrammingLanguages } from '@/features/programming/data/mockProgramming';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://codyteens.edu.eg';
  const currentDate = new Date();

  // Static marketing & public pages
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}`,
      lastModified: currentDate,
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/pricing`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/login`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/curriculum`,
      lastModified: currentDate,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/programming`,
      lastModified: currentDate,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
  ];

  // Dynamic curriculum lesson routes
  // NOTE: there is no /curriculum/unit/[unitId] route in the app router, so
  // advertising it here made the sitemap list URLs that returned 404.
  const curriculumRoutes: MetadataRoute.Sitemap = mockUnits.flatMap((unit) =>
    unit.lessons.map((lesson) => ({
      url: `${baseUrl}/curriculum/lesson/${lesson.id}`,
      lastModified: currentDate,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    }))
  );

  // Dynamic programming languages & topics routes
  const programmingRoutes: MetadataRoute.Sitemap = mockProgrammingLanguages.flatMap((lang) => [
    {
      url: `${baseUrl}/programming/lang/${lang.id}`,
      lastModified: currentDate,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    },
    ...lang.topics.map((topic) => ({
      url: `${baseUrl}/programming/topic/${topic.id}`,
      lastModified: currentDate,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
  ]);

  return [...staticRoutes, ...curriculumRoutes, ...programmingRoutes];
}
