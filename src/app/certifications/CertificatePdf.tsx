"use client";

import { useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { ChevronLeft, ChevronRight, Minus, Plus, RotateCcw } from "lucide-react";
import { TransformComponent, TransformWrapper } from "react-zoom-pan-pinch";
import { buttonBaseClasses, buttonVariantClasses } from "@/components/shared/Button";
import { useReducedMotion } from "@/hooks";

const controlClass = `${buttonBaseClasses} ${buttonVariantClasses.outline} certificate-viewer-icon`;

export function CertificatePdf({ url, title }: { url: string; title: string }) {
  const [document, setDocument] = useState<PDFDocumentProxy | null>(null);
  const [page, setPage] = useState(1);
  const [error, setError] = useState(false);
  const [readyPage, setReadyPage] = useState(0);
  const [scale, setScale] = useState(1);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = useReducedMotion();
  const duration = reducedMotion ? 0 : 180;

  useEffect(() => {
    let disposed = false;
    let task: ReturnType<typeof import("pdfjs-dist").getDocument> | undefined;
    import("pdfjs-dist").then(pdfjs => {
      if (disposed) return;
      pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
      task = pdfjs.getDocument({ url: encodeURI(url) });
      return task.promise.then(pdf => { if (!disposed) setDocument(pdf); });
    }).catch(error => { if (!disposed) { console.error("Certificate PDF preview failed", error); setError(true); } });
    return () => { disposed = true; void task?.destroy(); };
  }, [url]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!document || !canvas) return;
    let disposed = false;
    let renderTask: ReturnType<Awaited<ReturnType<PDFDocumentProxy["getPage"]>>["render"]> | undefined;
    document.getPage(page).then(pdfPage => {
      if (disposed) return;
      const original = pdfPage.getViewport({ scale: 1 });
      // Render enough detail for pinch zoom, while capping canvas memory on phones.
      const viewport = pdfPage.getViewport({ scale: Math.min(2048 / original.width, 2048 / original.height, 3) });
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      renderTask = pdfPage.render({ canvas, viewport });
      return renderTask.promise.then(() => { if (!disposed) setReadyPage(page); });
    }).catch(error => { if (!disposed) { console.error("Certificate PDF preview failed", error); setError(true); } });
    return () => { disposed = true; renderTask?.cancel(); };
  }, [document, page]);

  if (error) return <div className="p-6 text-center mobile-type-body"><p>The PDF preview could not load.</p><a href={encodeURI(url)} target="_blank" rel="noopener noreferrer" className={`${buttonBaseClasses} ${buttonVariantClasses.outline} px-5 py-3 mt-4`}>Open original PDF<span className="sr-only"> (new tab)</span></a></div>;

  return (
    <div className="h-full min-h-0 flex flex-col">
      <TransformWrapper key={page} minScale={1} maxScale={4} centerOnInit onTransform={(_, state) => setScale(state.scale)} doubleClick={{ mode: "toggle", step: 1, animationTime: duration }} zoomAnimation={{ disabled: reducedMotion }} velocityAnimation={{ disabled: true }}>
        {({ zoomIn, zoomOut, resetTransform }) => <>
          <div className="relative flex-1 min-h-0">
            {readyPage !== page && <p role="status" className="absolute inset-0 flex items-center justify-center mobile-type-label">Loading PDF…</p>}
            <TransformComponent wrapperStyle={{ width: "100%", height: "100%", touchAction: "none" }} contentStyle={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", padding: "12px" }}>
              <canvas ref={canvasRef} role="img" aria-label={`${title}, PDF page ${page}`} className={`max-w-full max-h-full object-contain ${readyPage === page ? "" : "invisible"}`} />
            </TransformComponent>
          </div>
          <div className="flex items-center justify-center gap-3 px-4 pt-3" role="group" aria-label="PDF zoom controls">
            <button className={controlClass} aria-label="Zoom out PDF" disabled={scale <= 1.01} onClick={() => void zoomOut(0.5, duration)}><Minus className="size-5" /></button>
            <output className="mobile-type-label min-w-12 text-center tabular-nums" aria-label="PDF zoom level">{Math.round(scale * 100)}%</output>
            <button className={controlClass} aria-label="Zoom in PDF" disabled={scale >= 3.99} onClick={() => void zoomIn(0.5, duration)}><Plus className="size-5" /></button>
            <button className={controlClass} aria-label="Reset PDF zoom" disabled={scale <= 1.01} onClick={() => void resetTransform(duration)}><RotateCcw className="size-5" /></button>
          </div>
        </>}
      </TransformWrapper>
      {document && document.numPages > 1 && <div className="flex justify-center items-center gap-3 mt-2">
        <button className={controlClass} aria-label="Previous PDF page" disabled={page === 1} onClick={() => { setScale(1); setPage(page - 1); }}><ChevronLeft className="size-5" /></button>
        <p role="status" className="mobile-type-label">Page {page} of {document.numPages}</p>
        <button className={controlClass} aria-label="Next PDF page" disabled={page === document.numPages} onClick={() => { setScale(1); setPage(page + 1); }}><ChevronRight className="size-5" /></button>
      </div>}
      <p className="mobile-type-caption text-center text-slate-300 px-4 py-2">Pinch or double-tap to zoom. Drag to explore.</p>
    </div>
  );
}
