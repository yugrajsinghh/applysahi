import type { Metadata } from 'next';
import { PdfToJpg } from '@/components/pdf-to-jpg';
import { ToolPageShell } from '@/components/tool-page-shell';
import { ToolSeoContent } from '@/components/tool-seo-content';

export const metadata: Metadata = { title: 'Free PDF to JPG Converter Online', description: 'Convert PDF pages into downloadable JPG images locally in your browser. Choose image quality; no upload needed.', alternates: { canonical: '/tools/pdf-to-jpg' } };

export default function Page() {
  return <ToolPageShell title="PDF to JPG converter" description="Turn each PDF page into a separate JPG image. Choose quality and download the pages you need." points={['Convert up to 40 PDF pages to JPG images.','Choose high, balanced, or smaller-file quality.','Pages render locally in your browser.']}>
    <PdfToJpg />
    <ToolSeoContent name="the PDF to JPG converter" shortAnswer="HateExam renders PDF pages as separate JPG images in your browser. Choose image quality, convert up to 40 pages, and download the JPGs individually." steps={['Choose a PDF from your device.','Select High, Balanced, or Smaller file quality.','Convert the pages to JPG.','Download the pages you need.']} faqs={[{ question: 'Does this convert every PDF page?', answer: 'Yes, up to 40 pages per file. Each page is rendered as its own JPG image.' }, { question: 'Can I choose image quality?', answer: 'Yes. Choose high, balanced, or smaller-file quality before conversion.' }, { question: 'Are my files uploaded?', answer: 'No. PDF pages are rendered on your device and are not uploaded to HateExam.' }]} related={[{ href: '/tools/image-to-pdf', label: 'Convert JPG to PDF' }, { href: '/tools/pdf-organizer', label: 'Split and organize PDF pages' }]} />
  </ToolPageShell>;
}
