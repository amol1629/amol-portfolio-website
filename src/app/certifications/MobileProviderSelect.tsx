"use client";

import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { Check, ChevronDown } from "lucide-react";
import { buttonBaseClasses, buttonVariantClasses } from "@/components/shared/Button";

type ProviderOption = { value: string; label: string; count: number };

export function MobileProviderSelect({ options, value, onChange }: {
  options: ProviderOption[];
  value: string;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const id = useId();
  const selectedIndex = Math.max(0, options.findIndex(option => option.value === value));
  const selected = options[selectedIndex];

  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open]);

  useEffect(() => {
    if (open) listRef.current?.children[highlight]?.scrollIntoView({ block: "nearest" });
  }, [open, highlight]);

  const choose = (index: number) => {
    const option = options[index];
    if (!option) return;
    onChange(option.value);
    setOpen(false);
    triggerRef.current?.focus({ preventScroll: true });
  };

  return (
    <div ref={rootRef} className="relative" onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }}>
      <span id={`${id}-label`} className="mobile-type-label block mb-2 text-[rgb(var(--color-fg-secondary))]">Certificate provider</span>
      <button ref={triggerRef} type="button" role="combobox" aria-expanded={open} aria-haspopup="listbox"
        aria-controls={`${id}-options`} aria-labelledby={`${id}-label ${id}-value`}
        aria-activedescendant={open ? `${id}-option-${highlight}` : undefined}
        className={cn(buttonBaseClasses, buttonVariantClasses.outline, "w-full min-h-12 gap-3 px-4 py-3 justify-between", open && "border-cyan-400/40 ring-2 ring-cyan-400/15")}
        onClick={() => { setHighlight(selectedIndex); setOpen(!open); }}
        onKeyDown={event => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            const direction = event.key === "ArrowDown" ? 1 : -1;
            setHighlight(open ? Math.max(0, Math.min(options.length - 1, highlight + direction)) : selectedIndex);
            setOpen(true);
          } else if (open && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); choose(highlight); }
          else if (open && event.key === "Home") { event.preventDefault(); setHighlight(0); }
          else if (open && event.key === "End") { event.preventDefault(); setHighlight(options.length - 1); }
          else if (event.key === "Escape") { event.preventDefault(); setOpen(false); }
          else if (event.key === "Tab") setOpen(false);
          else if (event.key.length === 1 && event.key !== " ") {
            const match = options.findIndex(option => option.label.toLowerCase().startsWith(event.key.toLowerCase()));
            if (match >= 0) { setHighlight(match); setOpen(true); }
          }
        }}>
        <span id={`${id}-value`} className="min-w-0 truncate">{selected?.label} <span className="text-white/50">({selected?.count})</span></span>
        <ChevronDown aria-hidden="true" className={`size-4 shrink-0 text-cyan-300 transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <ul ref={listRef} id={`${id}-options`} role="listbox" aria-labelledby={`${id}-label`} data-lenis-prevent
        className="absolute top-full left-0 right-0 z-30 mt-2 max-h-72 overflow-y-auto overscroll-contain rounded-2xl border border-white/15 bg-[rgba(5,4,8,0.8)] backdrop-blur-xl p-2 shadow-[0_12px_32px_rgba(0,0,0,0.3)]">
        {options.map((option, index) => <li key={option.value} id={`${id}-option-${index}`} role="option" aria-selected={option.value === value}
          onPointerMove={() => setHighlight(index)} onMouseDown={event => event.preventDefault()} onClick={() => choose(index)}
          className={`mobile-type-label flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-xl border px-3 py-2 transition-colors motion-reduce:transition-none ${highlight === index ? "border-cyan-400/25 bg-[linear-gradient(135deg,rgba(6,182,212,0.15),rgba(139,92,246,0.15))] text-white" : "border-transparent text-white/70 hover:bg-white/5 hover:text-white"} ${option.value === value ? "text-cyan-300" : ""}`}>
          <span>{option.label} <span className="text-white/50">({option.count})</span></span>
          {option.value === value && <Check aria-hidden="true" className="size-4 shrink-0 text-cyan-300" />}
        </li>)}
      </ul>}
    </div>
  );
}
