"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function HorizontalScroller({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    function onWheel(event: WheelEvent) {
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      const el = ref.current;
      if (!el) return;
      if (el.scrollHeight - el.clientHeight > 1) return;
      event.preventDefault();
      window.scrollBy({ top: event.deltaY, left: 0, behavior: "auto" });
    }

    node.addEventListener("wheel", onWheel, { passive: false });
    return () => node.removeEventListener("wheel", onWheel);
  }, []);

  return (
    <div ref={ref} className={`overflow-x-auto ${className ?? ""}`}>
      {children}
    </div>
  );
}
