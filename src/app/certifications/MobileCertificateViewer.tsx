"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import { ExternalLink, FileText, Minus, Plus, RotateCcw, X } from "lucide-react";
import { TransformComponent, TransformWrapper } from "react-zoom-pan-pinch";
import { useReducedMotion } from "@/hooks";
import { buttonBaseClasses, buttonVariantClasses } from "@/components/shared/Button";
import type { Certification } from "@/types";

const CertificatePdf = dynamic(() => import("./CertificatePdf").then(module => module.CertificatePdf), { ssr: false, loading: () => <p role="status" className="p-6 mobile-type-label">Loading PDF viewer…</p> });

interface MobileCertificateViewerProps {
  cert: Certification;
  onClose: () => void;
  onRestoreFocus?: (() => void) | undefined;
}

export function MobileCertificateViewer({ cert, onClose, onRestoreFocus }: MobileCertificateViewerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [view, setView] = useState<"image" | "pdf">(cert.badgeImage ? "image" : "pdf");
  const [scale, setScale] = useState(1);
  const [imageError, setImageError] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const duration = prefersReducedMotion ? 0 : 180;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
      onRestoreFocus?.();
    };
  }, [onRestoreFocus]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="mobile-certificate-viewer"
      data-lenis-prevent
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onKeyDown={(event) => {
        if (event.key !== "Tab") return;
        const elements = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button:not([disabled]),a[href],iframe,[tabindex="0"]')).filter(element => element.getClientRects().length > 0);
        const first = elements[0];
        const last = elements[elements.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }}
    >
      <header className="certificate-viewer-header">
        <div className="min-w-0">
          <h2 id={titleId} className="mobile-type-title font-semibold line-clamp-2">{cert.shortName ?? cert.name}</h2>
          <p className="mobile-type-caption text-slate-300 mt-1">Issued {new Date(cert.issueDate).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" })}</p>
        </div>
        <button type="button" className={`${buttonBaseClasses} ${buttonVariantClasses.outline} certificate-viewer-icon`} aria-label="Close certificate" onClick={onClose}><X className="size-5" /></button>
      </header>

      {cert.badgeImage && cert.pdfUrl && (
        <div className="flex gap-2 px-4 pb-3" role="group" aria-label="Certificate format">
          <button type="button" className={`${buttonBaseClasses} ${buttonVariantClasses.ghost} certificate-format-button`} aria-pressed={view === "image"} onClick={() => setView("image")}>Image</button>
          <button type="button" className={`${buttonBaseClasses} ${buttonVariantClasses.ghost} certificate-format-button`} aria-pressed={view === "pdf"} onClick={() => setView("pdf")}>PDF</button>
        </div>
      )}

      <div className="certificate-viewer-content">
        {view === "image" && cert.badgeImage ? (
          imageError ? <div className="p-6 text-center"><p className="mobile-type-body">The preview could not load.</p><a href={cert.badgeImage} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-cyan-300 underline">Open original image<span className="sr-only"> (new tab)</span></a></div> :
          <TransformWrapper minScale={1} maxScale={4} centerOnInit onTransform={(_, state) => setScale(state.scale)}
            doubleClick={{ mode: "toggle", step: 1, animationTime: duration }}
            zoomAnimation={{ disabled: prefersReducedMotion }} velocityAnimation={{ disabled: true }}
            autoAlignment={{ animationTime: duration, velocityAlignmentTime: duration }}>
            {({ zoomIn, zoomOut, resetTransform }) => (
              <div className="flex h-full min-h-0 flex-col">
                <div className="min-h-0 flex-1">
                  <TransformComponent wrapperClass="certificate-zoom-stage" contentClass="certificate-zoom-image" wrapperStyle={{ width: "100%", height: "100%", touchAction: "none" }} contentStyle={{ width: "100%", height: "100%" }}>
                    <Image src={cert.badgeImage!} alt={`${cert.name} certificate`} fill sizes="100vw" className="object-contain p-3 select-none" draggable={false} onError={() => setImageError(true)} />
                  </TransformComponent>
                </div>
                <div className="flex items-center justify-center gap-3 px-4 pt-3" role="group" aria-label="Certificate zoom controls">
                  <button type="button" className={`${buttonBaseClasses} ${buttonVariantClasses.outline} certificate-viewer-icon`} aria-label="Zoom out" disabled={scale <= 1.01} onClick={() => void zoomOut(0.5, duration)}><Minus className="size-5" /></button>
                  <output className="mobile-type-label min-w-12 text-center tabular-nums" aria-label="Zoom level">{Math.round(scale * 100)}%</output>
                  <button type="button" className={`${buttonBaseClasses} ${buttonVariantClasses.outline} certificate-viewer-icon`} aria-label="Zoom in" disabled={scale >= 3.99} onClick={() => void zoomIn(0.5, duration)}><Plus className="size-5" /></button>
                  <button type="button" className={`${buttonBaseClasses} ${buttonVariantClasses.outline} certificate-viewer-icon`} aria-label="Reset zoom" disabled={scale <= 1.01} onClick={() => void resetTransform(duration)}><RotateCcw className="size-5" /></button>
                </div>
                <p className="mobile-type-caption text-center text-slate-300 px-4 py-2">Pinch or double-tap to zoom. Drag to explore.</p>
              </div>
            )}
          </TransformWrapper>
        ) : cert.pdfUrl ? (
          <CertificatePdf url={cert.pdfUrl} title={cert.name} />
        ) : <p className="mobile-type-body p-6">Use the verification link to view this credential.</p>}
      </div>

      <footer className="certificate-viewer-actions">
        {cert.pdfUrl && <a className={`${buttonBaseClasses} ${buttonVariantClasses.outline} certificate-viewer-action`} href={cert.pdfUrl} target="_blank" rel="noopener noreferrer"><FileText className="size-4" />Open PDF<span className="sr-only"> (new tab)</span></a>}
        {cert.verificationUrl && <a className={`${buttonBaseClasses} ${buttonVariantClasses.primary} certificate-viewer-action`} href={cert.verificationUrl} target="_blank" rel="noopener noreferrer"><ExternalLink className="size-4" />Verify credential<span className="sr-only"> (new tab)</span></a>}
      </footer>
    </dialog>
  );
}
