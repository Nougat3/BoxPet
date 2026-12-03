"use client";

import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type WheelEvent as ReactWheelEvent,
} from "react";

type Props = {
  width: number;
  height: number;
  /** World coords to keep roughly centered on first paint */
  focusX?: number;
  focusY?: number;
  initialScale?: number;
  minScale?: number;
  maxScale?: number;
  className?: string;
  background?: string;
  onTapWorld?: (x: number, y: number) => void;
  children: ReactNode;
};

type Point = { x: number; y: number };

export function WorldMapView({
  width,
  height,
  focusX = width / 2,
  focusY = height / 2,
  initialScale = 0.8,
  minScale = 0.4,
  maxScale = 1.75,
  className = "",
  background = "#b8f0d4",
  onTapWorld,
  children,
}: Props) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState<Point>({ x: 0, y: 0 });
  const [scale, setScale] = useState(initialScale);
  const [ready, setReady] = useState(false);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    moved: boolean;
  } | null>(null);
  const pinchRef = useRef<{ distance: number; scale: number } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const scaleRef = useRef(scale);
  const offsetRef = useRef(offset);
  scaleRef.current = scale;
  offsetRef.current = offset;

  const clampOffset = useCallback(
    (next: Point, nextScale: number, vw: number, vh: number) => {
      const mapW = width * nextScale;
      const mapH = height * nextScale;
      const minX = Math.min(0, vw - mapW);
      const minY = Math.min(0, vh - mapH);
      const maxX = Math.max(0, vw - mapW);
      const maxY = Math.max(0, vh - mapH);
      // When map smaller than viewport, allow centering range
      if (mapW <= vw && mapH <= vh) {
        return {
          x: Math.min(maxX, Math.max(minX, next.x)),
          y: Math.min(maxY, Math.max(minY, next.y)),
        };
      }
      return {
        x: Math.min(0, Math.max(minX, next.x)),
        y: Math.min(0, Math.max(minY, next.y)),
      };
    },
    [height, width],
  );

  const centerOn = useCallback(
    (wx: number, wy: number, nextScale: number) => {
      const el = viewportRef.current;
      if (!el) return;
      const vw = el.clientWidth;
      const vh = el.clientHeight;
      if (vw < 8 || vh < 8) return;
      const next = clampOffset(
        { x: vw / 2 - wx * nextScale, y: vh / 2 - wy * nextScale },
        nextScale,
        vw,
        vh,
      );
      setScale(nextScale);
      setOffset(next);
      setReady(true);
    },
    [clampOffset],
  );

  useLayoutEffect(() => {
    centerOn(focusX, focusY, initialScale);
    // Second pass after layout settles (flex/dvh)
    const id = window.requestAnimationFrame(() => {
      centerOn(focusX, focusY, initialScale);
    });
    return () => window.cancelAnimationFrame(id);
  }, [centerOn, focusX, focusY, initialScale]);

  function clientToWorld(clientX: number, clientY: number): Point | null {
    const el = viewportRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const mx = clientX - rect.left;
    const my = clientY - rect.top;
    return {
      x: (mx - offsetRef.current.x) / scaleRef.current,
      y: (my - offsetRef.current.y) / scaleRef.current,
    };
  }

  function onPointerDown(e: ReactPointerEvent<HTMLDivElement>) {
    if (pinchRef.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: offset.x,
      originY: offset.y,
      moved: false,
    };
    setIsDragging(true);
  }

  function onPointerMove(e: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    const el = viewportRef.current;
    if (!drag || drag.pointerId !== e.pointerId || pinchRef.current || !el) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (Math.abs(dx) + Math.abs(dy) > 8) drag.moved = true;
    setOffset(
      clampOffset(
        { x: drag.originX + dx, y: drag.originY + dy },
        scale,
        el.clientWidth,
        el.clientHeight,
      ),
    );
  }

  function onPointerUp(e: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const wasTap = !drag.moved;
    dragRef.current = null;
    setIsDragging(false);
    if (wasTap && onTapWorld) {
      const target = e.target as HTMLElement | null;
      if (target?.closest("[data-map-hotspot='true']")) return;
      const world = clientToWorld(e.clientX, e.clientY);
      if (world) {
        onTapWorld(
          Math.max(60, Math.min(width - 60, world.x)),
          Math.max(60, Math.min(height - 60, world.y)),
        );
      }
    }
  }

  function onWheel(e: ReactWheelEvent<HTMLDivElement>) {
    e.preventDefault();
    const el = viewportRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    const nextScale = Math.min(maxScale, Math.max(minScale, scale * delta));
    const worldX = (mx - offset.x) / scale;
    const worldY = (my - offset.y) / scale;
    setScale(nextScale);
    setOffset(
      clampOffset(
        { x: mx - worldX * nextScale, y: my - worldY * nextScale },
        nextScale,
        el.clientWidth,
        el.clientHeight,
      ),
    );
  }

  function onTouchStart(e: React.TouchEvent<HTMLDivElement>) {
    if (e.touches.length === 2) {
      const [a, b] = [e.touches[0], e.touches[1]];
      pinchRef.current = {
        distance: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY),
        scale,
      };
      dragRef.current = null;
      setIsDragging(false);
    }
  }

  function onTouchMove(e: React.TouchEvent<HTMLDivElement>) {
    const el = viewportRef.current;
    if (e.touches.length === 2 && pinchRef.current && el) {
      e.preventDefault();
      const [a, b] = [e.touches[0], e.touches[1]];
      const distance = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
      const nextScale = Math.min(
        maxScale,
        Math.max(minScale, pinchRef.current.scale * (distance / pinchRef.current.distance)),
      );
      setScale(nextScale);
      setOffset((prev) =>
        clampOffset(prev, nextScale, el.clientWidth, el.clientHeight),
      );
    }
  }

  function onTouchEnd(e: React.TouchEvent<HTMLDivElement>) {
    if (e.touches.length < 2) pinchRef.current = null;
  }

  function zoomBy(factor: number) {
    const el = viewportRef.current;
    if (!el) return;
    const mx = el.clientWidth / 2;
    const my = el.clientHeight / 2;
    const nextScale = Math.min(maxScale, Math.max(minScale, scale * factor));
    const worldX = (mx - offset.x) / scale;
    const worldY = (my - offset.y) / scale;
    setScale(nextScale);
    setOffset(
      clampOffset(
        { x: mx - worldX * nextScale, y: my - worldY * nextScale },
        nextScale,
        el.clientWidth,
        el.clientHeight,
      ),
    );
  }

  return (
    <div className={`relative isolate overflow-hidden bg-sky/40 ${className}`}>
      <div
        ref={viewportRef}
        className={`absolute inset-0 touch-none ${
          isDragging ? "cursor-grabbing" : "cursor-grab"
        }`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onWheel={onWheel}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <div
          className="relative origin-top-left will-change-transform"
          style={{
            width,
            height,
            background,
            opacity: ready ? 1 : 0.4,
            transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
          }}
        >
          {children}
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-3 right-3 z-30 flex flex-col gap-2">
        <button
          type="button"
          className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-2xl border-4 border-white bg-white text-xl font-black shadow-toy-sm"
          onClick={() => zoomBy(1.15)}
          aria-label="Lähennä"
        >
          +
        </button>
        <button
          type="button"
          className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-2xl border-4 border-white bg-white text-xl font-black shadow-toy-sm"
          onClick={() => zoomBy(1 / 1.15)}
          aria-label="Loitonna"
        >
          −
        </button>
      </div>
    </div>
  );
}

export function MapHotspot({
  x,
  y,
  children,
  onActivate,
  disabled,
  label,
}: {
  x: number;
  y: number;
  children: ReactNode;
  onActivate?: () => void;
  disabled?: boolean;
  label?: string;
}) {
  const start = useRef<Point | null>(null);

  return (
    <button
      type="button"
      data-map-hotspot="true"
      disabled={disabled}
      aria-label={label}
      className="absolute z-10 -translate-x-1/2 -translate-y-1/2 touch-manipulation disabled:opacity-60"
      style={{ left: x, top: y }}
      onPointerDown={(e) => {
        e.stopPropagation();
        start.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerUp={(e) => {
        e.stopPropagation();
        if (!start.current || disabled || !onActivate) return;
        const dx = Math.abs(e.clientX - start.current.x);
        const dy = Math.abs(e.clientY - start.current.y);
        if (dx + dy < 12) onActivate();
        start.current = null;
      }}
    >
      {children}
    </button>
  );
}
