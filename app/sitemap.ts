import type { MetadataRoute } from 'next';
import { examSlug, priorityExams } from '@/lib/exam-seo';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://hateexam.com';

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    '',
    '/exams',
    '/guides',
    '/guides/resize-exam-photo-in-kb',
    '/guides/photo-signature-size',
    '/guides/jpg-to-pdf-for-exam-form',
    '/about',
    '/privacy',
    '/terms',
    '/tools/photo-signature-resizer',
    '/tools/exam-photo-studio',
    '/tools/exam-size-finder',
    '/tools/exam-file-checker',
    '/tools/image-compressor',
    '/tools/png-to-jpg',
    '/tools/image-to-pdf',
    '/tools/heic-to-jpg',
    '/tools/pdf-merger',
    '/tools/pdf-compressor',
    '/tools/pdf-organizer',
    '/tools/pdf-to-jpg',
  ];
  const pages: MetadataRoute.Sitemap = paths.map((path) => ({
    url: `${siteUrl}${path}`,
    lastModified: new Date('2026-11-26'),
    changeFrequency: path ? 'monthly' : 'weekly',
    priority: path.startsWith('/tools/') ? 0.9 : path ? 0.6 : 1,
  }));
  const examPages: MetadataRoute.Sitemap = priorityExams.map((exam) => ({
    url: `${siteUrl}/exams/${examSlug(exam.name)}`,
    lastModified: new Date('2026-11-26'),
    changeFrequency: 'monthly',
    priority: 0.8,
  }));
  return [...pages, ...examPages];
}
