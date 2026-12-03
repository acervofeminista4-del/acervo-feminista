import type { MetadataRoute } from 'next'
import {
  CATEGORIES,
  ENTRIES,
  SECTIONS,
  THEMATIC_AXES,
  absoluteUrl,
  axisPath,
  categoryPath,
  entriesByAxis,
  entriesByCategory,
  entryPath,
  sectionPath,
} from '@/lib/acervo'

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date()

  return [
    { url: absoluteUrl('/'), lastModified, changeFrequency: 'weekly', priority: 1 },
    { url: absoluteUrl('/indice'), lastModified, changeFrequency: 'weekly', priority: 0.9 },
    ...CATEGORIES.filter((c) => entriesByCategory(c.name).length > 0).map((c) => ({
      url: absoluteUrl(categoryPath(c.name)),
      lastModified,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),
    ...SECTIONS.map((s) => ({
      url: absoluteUrl(sectionPath(s.slug)),
      lastModified,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),
    ...THEMATIC_AXES.filter((a) => entriesByAxis(a).length > 0).map((a) => ({
      url: absoluteUrl(axisPath(a)),
      lastModified,
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    })),
    ...ENTRIES.map((e) => ({
      url: absoluteUrl(entryPath(e.id)),
      lastModified,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
  ]
}
