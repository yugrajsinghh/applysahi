'use client';

import { useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Download, FilePlus2, RotateCw, Scissors, Trash2 } from 'lucide-react';

type PageItem = { sourceIndex: number; rotation: number };
type SplitFile = { name: string; url: string };

export function PdfOrganizer() {
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState<PageItem[]>([]);
  const [ranges, setRanges] = useState('');
  const [splits, setSplits] = useState<SplitFile[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  function choose(next: File | null) {
    splits.forEach((item) => URL.revokeObjectURL(item.url));
    setSplits([]);
    setError('');
    setFile(next);
    setPages([]);
    if (!next) return;
    if (next.size > 40 * 1024 * 1024) {
      setError('Choose a PDF smaller than 40 MB for browser processing.');
      setFile(null);
      return;
    }
    void next.arrayBuffer().then(async (bytes) => {
      try {
        const { PDFDocument } = await import('pdf-lib');
        const pdf = await PDFDocument.load(bytes);
        if (pdf.getPageCount() > 100) throw new Error('For browser safety, this tool supports up to 100 pages.');
        setPages(pdf.getPages().map((page, sourceIndex) => ({ sourceIndex, rotation: page.getRotation().angle })));
      } catch (cause) {
        setFile(null);
        setError(cause instanceof Error ? cause.message : 'This PDF could not be opened.');
      }
    });
  }

  function move(index: number, offset: number) {
    const target = index + offset;
    if (target < 0 || target >= pages.length) return;
    setPages((current) => {
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  function parseRanges(pageCount: number): number[][] {
    const groups = ranges.split(',').map((part) => part.trim()).filter(Boolean).map((part) => {
      const match = /^(\d+)(?:\s*-\s*(\d+))?$/.exec(part);
      if (!match) throw new Error('Enter page ranges like 1-3, 5, 8-10.');
      const start = Number(match[1]); const end = Number(match[2] ?? match[1]);
      if (start < 1 || end < start || end > pageCount) throw new Error(`Page ranges must be between 1 and ${pageCount}.`);
      return Array.from({ length: end - start + 1 }, (_, index) => start - 1 + index);
    });
    if (!groups.length) throw new Error('Enter at least one page or range to split.');
    return groups;
  }

  async function saveOrganized() {
    if (!file || !pages.length) return;
    setBusy(true); setError('');
    try {
      const { PDFDocument, degrees } = await import('pdf-lib');
      const source = await PDFDocument.load(await file.arrayBuffer());
      const output = await PDFDocument.create();
      const copied = await output.copyPages(source, pages.map((page) => page.sourceIndex));
      copied.forEach((page, index) => { page.setRotation(degrees(pages[index].rotation)); output.addPage(page); });
      const bytes = await output.save();
      const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a'); link.href = url; link.download = 'HATEEXAM_ORGANIZED_READY.pdf'; link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      window.dispatchEvent(new Event('hateexam:file-completed'));
    } catch { setError('This PDF could not be saved. Password-protected files are not supported yet.'); }
    finally { setBusy(false); }
  }

  async function splitPdf() {
    if (!file) return;
    setBusy(true); setError('');
    splits.forEach((item) => URL.revokeObjectURL(item.url)); setSplits([]);
    try {
      const { PDFDocument } = await import('pdf-lib');
      const source = await PDFDocument.load(await file.arrayBuffer());
      const groups = parseRanges(source.getPageCount());
      const results: SplitFile[] = [];
      for (const [index, pageIndices] of groups.entries()) {
        const output = await PDFDocument.create();
        const copied = await output.copyPages(source, pageIndices);
        copied.forEach((page) => output.addPage(page));
        const bytes = await output.save();
        const safeBase = file.name.replace(/\.pdf$/i, '').replace(/[^a-z0-9_-]+/gi, '_');
        results.push({ name: `${safeBase}_part_${index + 1}.pdf`, url: URL.createObjectURL(new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' })) });
      }
      setSplits(results);
      window.dispatchEvent(new Event('hateexam:file-completed'));
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'The PDF could not be split.'); }
    finally { setBusy(false); }
  }

  return <div className="simple-tool">
    <input ref={input} hidden type="file" accept="application/pdf,.pdf" onChange={(event) => choose(event.target.files?.[0] ?? null)} />
    <button className="drop-card" type="button" onClick={() => input.current?.click()} disabled={busy}>
      <FilePlus2 size={34} /><strong>{file ? file.name : 'Choose a PDF to organize or split'}</strong><span>{file ? `${pages.length} pages · ${(file.size / 1024 / 1024).toFixed(1)} MB` : 'Up to 40 MB · processed on your device'}</span>
    </button>
    {pages.length > 0 && <>
      <h2>Organize pages</h2>
      <ol className="simple-file-list">{pages.map((page, index) => <li key={`${page.sourceIndex}-${index}`}>
        <span><strong>Page {page.sourceIndex + 1}</strong><small>Output position {index + 1} · rotated {((page.rotation % 360) + 360) % 360}°</small></span>
        <span className="pdf-page-actions">
          <button type="button" aria-label={`Move page ${page.sourceIndex + 1} up`} disabled={index === 0} onClick={() => move(index, -1)}><ArrowUp size={16}/></button>
          <button type="button" aria-label={`Move page ${page.sourceIndex + 1} down`} disabled={index === pages.length - 1} onClick={() => move(index, 1)}><ArrowDown size={16}/></button>
          <button type="button" aria-label={`Rotate page ${page.sourceIndex + 1}`} onClick={() => setPages((current) => current.map((item, i) => i === index ? { ...item, rotation: (item.rotation + 90) % 360 } : item))}><RotateCw size={16}/></button>
          <button type="button" aria-label={`Delete page ${page.sourceIndex + 1}`} onClick={() => setPages((current) => current.filter((_, i) => i !== index))}><Trash2 size={16}/></button>
        </span>
      </li>)}</ol>
      <button className="tool-action" disabled={!pages.length || busy} onClick={() => void saveOrganized()}>{busy ? 'Preparing PDF…' : <><Download size={18}/> Download organized PDF</>}</button>
      <section className="pdf-split-box"><h2><Scissors size={19}/> Split into separate PDFs</h2><label>Pages or ranges <input value={ranges} onChange={(event) => setRanges(event.target.value)} placeholder="Example: 1-3, 5, 8-10" /></label><p>Each comma-separated range becomes a separate PDF. Download the results one by one.</p><button className="tool-secondary" disabled={busy} onClick={() => void splitPdf()}>{busy ? 'Splitting…' : 'Create split PDFs'}</button>
        {splits.map((item) => <a className="pdf-split-download" key={item.url} href={item.url} download={item.name}><Download size={17}/>{item.name}</a>)}
      </section>
    </>}
    {error && <p className="tool-error" role="alert">{error}</p>}
  </div>;
}
