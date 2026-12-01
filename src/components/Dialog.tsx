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

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      className={`m-auto w-[calc(100%-1.5rem)] rounded-[20px] bg-transparent p-0 text-ink shadow-none ${
        wide ? "max-w-2xl" : "max-w-md"
      }`}
    >
      <div className="surface-lift max-h-[min(86vh,720px)] overflow-y-auto overscroll-contain rounded-[20px] p-2">
        <div className="rounded-[12px] bg-white px-5 py-4">
          <div className="mb-4 flex items-start justify-between gap-3">
            <h2 className="font-display text-xl text-forest-950">{title}</h2>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex size-9 items-center justify-center rounded-full text-muted"
              aria-label="Cerrar"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
          {children}
        </div>
      </div>
    </dialog>
  );
}
