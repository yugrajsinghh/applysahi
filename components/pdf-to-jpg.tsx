'use client';

import { useRef, useState } from 'react';
import { Download, FileImage, Upload } from 'lucide-react';

type PageImage = { page: number; url: string; name: string; size: number };

export function PdfToJpg() {
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [images, setImages] = useState<PageImage[]>([]);
  const [quality, setQuality] = useState('0.88');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  function clearImages() { images.forEach((item) => URL.revokeObjectURL(item.url)); setImages([]); }

  async function convert() {
    if (!file) return;
    setBusy(true); setError(''); clearImages();
    try {
      const pdfjs = await import('pdfjs-dist');
      await import('pdfjs-dist/build/pdf.worker.mjs');
      const pdf = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
      if (pdf.numPages > 40) throw new Error('For browser safety, convert up to 40 pages at a time.');
      const outputs: PageImage[] = [];
      const base = file.name.replace(/\.pdf$/i, '').replace(/[^a-z0-9_-]+/gi, '_') || 'document';
      for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
        const page = await pdf.getPage(pageNumber);
        const original = page.getViewport({ scale: 1 });
        const viewport = page.getViewport({ scale: Math.min(2, 2200 / Math.max(original.width, original.height)) });
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(viewport.width)); canvas.height = Math.max(1, Math.round(viewport.height));
        const context = canvas.getContext('2d', { alpha: false });
        if (!context) throw new Error('Your browser could not render a PDF page.');
        context.fillStyle = '#fff'; context.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: context, viewport, canvas }).promise;
        const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', Number(quality)));
        canvas.width = 0; canvas.height = 0;
        if (!blob) throw new Error(`Page ${pageNumber} could not be converted.`);
        outputs.push({ page: pageNumber, url: URL.createObjectURL(blob), name: `${base}_page_${String(pageNumber).padStart(2, '0')}.jpg`, size: blob.size });
        page.cleanup();
      }
      await pdf.cleanup();
      setImages(outputs);
    } catch (cause) {
      clearImages();
      setError(cause instanceof Error ? cause.message : 'This PDF could not be converted.');
    } finally { setBusy(false); }
  }

  return <div className="simple-tool">
    <input ref={input} hidden type="file" accept="application/pdf,.pdf" onChange={(event) => { clearImages(); setError(''); setFile(event.target.files?.[0] ?? null); event.target.value = ''; }} />
    <button className="drop-card" type="button" onClick={() => input.current?.click()} disabled={busy}><FileImage size={34}/><strong>{file ? file.name : 'Choose a PDF'}</strong><span>{file ? `${(file.size / 1024 / 1024).toFixed(1)} MB` : 'Up to 40 pages · processed on your device'}</span></button>
    <label className="compress-target"><span>JPG quality</span><select value={quality} onChange={(event) => setQuality(event.target.value)}><option value="0.95">High</option><option value="0.88">Balanced</option><option value="0.72">Smaller file</option></select></label>
    <button className="tool-action" disabled={!file || busy} onClick={() => void convert()}>{busy ? 'Converting pages…' : <><Upload size={18}/> Convert PDF pages to JPG</>}</button>
    {error && <p className="tool-error" role="alert">{error}</p>}
    {images.length > 0 && <><p className="privacy-inline">Converted {images.length} pages. Download each JPG below.</p><ol className="simple-file-list">{images.map((item) => <li key={item.url}><span><strong>Page {item.page}</strong><small>{(item.size / 1024).toFixed(0)} KB</small></span><a href={item.url} download={item.name} onClick={() => window.dispatchEvent(new Event('hateexam:file-completed'))}><Download size={17}/> Download JPG</a></li>)}</ol></>}
    <p className="privacy-inline">PDF pages are rendered into images. Text in the JPGs will not be selectable.</p>
  </div>;
}
