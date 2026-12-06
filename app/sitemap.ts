import type { MetadataRoute } from 'next';

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://qulls.my.id'
).replace(/\/+$/, '');

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const alternates = {
    languages: {
      en: `${SITE_URL}/en`,
      id: `${SITE_URL}/id`,
    },
  };

  return [
    {
      url: `${SITE_URL}/en`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 1.0,
      alternates,
    },
    {
      url: `${SITE_URL}/id`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 1.0,
      alternates,
    },
  ];
}
