import type { Metadata } from 'next';
import { PdfOrganizer } from '@/components/pdf-organizer';
import { ToolPageShell } from '@/components/tool-page-shell';
import { ToolSeoContent } from '@/components/tool-seo-content';

export const metadata: Metadata = { title: 'Free PDF Splitter and Organizer Online', description: 'Split, reorder, rotate, or delete PDF pages in your browser. Files stay on your device.', alternates: { canonical: '/tools/pdf-organizer' } };

export default function Page() {
  return <ToolPageShell title="PDF splitter & page organizer" description="Separate page ranges into their own PDFs, reorder pages, rotate them, or remove pages before downloading." points={['Split page ranges into separate PDF files.','Reorder, rotate, or delete pages in one document.','Runs locally in your browser; no file upload.']}>
    <PdfOrganizer />
    <ToolSeoContent name="the PDF splitter and organizer" shortAnswer="Use this free browser tool to split selected page ranges into separate PDFs, or reorder, rotate, and remove pages before downloading an organized PDF." steps={['Choose a PDF from your device.','Use the page controls to reorder, rotate, or delete pages, then download the organized PDF.','To split, enter page numbers or ranges such as 1-3, 5, 8-10.','Create the split PDFs and download each result.']} faqs={[{ question: 'Can I split a PDF into separate files?', answer: 'Yes. Enter comma-separated page numbers or ranges. Each entry creates a separate PDF that you can download.' }, { question: 'Can I delete, rotate, or reorder PDF pages?', answer: 'Yes. Use the page controls, then download the organized PDF.' }, { question: 'Are my PDFs uploaded?', answer: 'No. The PDF is processed locally in your browser and is not sent to HateExam.' }]} related={[{ href: '/tools/pdf-merger', label: 'Merge PDF files' }, { href: '/tools/pdf-to-jpg', label: 'Convert PDF to JPG' }]} />
  </ToolPageShell>;
}
