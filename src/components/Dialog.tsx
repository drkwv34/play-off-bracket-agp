"use client";

import { useEffect, useRef, type ReactNode } from "react";

type DialogProps = {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
};

export function Dialog({ open, title, onClose, children, wide }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (open && !node.open) node.showModal();
    if (!open && node.open) node.close();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    const { body } = document;
    const previousHtmlOverflow = html.style.overflow;
    const previousBodyOverflow = body.style.overflow;
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    return () => {
      html.style.overflow = previousHtmlOverflow;
      body.style.overflow = previousBodyOverflow;
    };
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      className={`m-auto max-h-[85vh] w-[calc(100%-1.5rem)] overflow-hidden rounded-[20px] bg-transparent p-0 text-ink shadow-none ${
        wide ? "max-w-3xl" : "max-w-md"
      }`}
    >
      <div className="surface-lift max-h-[85vh] overflow-hidden rounded-[20px] p-2">
        <div className="dialog-scroll max-h-[calc(85vh-1rem)] overflow-y-auto overscroll-contain rounded-[12px] bg-white">
          <div className="sticky top-0 z-10 flex items-start justify-between gap-3 rounded-t-[12px] bg-white px-5 pb-3 pt-4">
            <h2 className="font-display text-xl text-forest-950">{title}</h2>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex size-9 shrink-0 items-center justify-center rounded-full text-muted"
              aria-label="Cerrar"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
          <div className="px-5 pb-4">{children}</div>
        </div>
      </div>
    </dialog>
  );
}
