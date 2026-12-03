"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Camera, Loader2, Move, RefreshCw, RotateCcw } from "lucide-react";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { FacecamCrop, LayoutOption } from "@/types/clip";

interface LayoutClipSelectorProps {
  layout: LayoutOption;
  setLayout: (l: LayoutOption) => void;
  url: string;
  facecamCrop: FacecamCrop;
  setFacecamCrop: (crop: FacecamCrop) => void;
}

export const DEFAULT_FACECAM_CROP: FacecamCrop = {
  x: 0.02,
  y: 0.56,
  w: 0.28,
  h: 0.37,
};

const NORMALIZED_ASPECT_RATIO = (1080 * 9) / (800 * 16);
const CORNER_PRESETS: { id: string; label: string; crop: FacecamCrop }[] = [
  {
    id: "bottom-left",
    label: "Bottom Left",
    crop: { x: 0.02, y: 0.56, w: 0.28, h: 0.37 },
  },
  {
    id: "bottom-right",
    label: "Bottom Right",
    crop: { x: 0.7, y: 0.56, w: 0.28, h: 0.37 },
  },
  {
    id: "top-left",
    label: "Top Left",
    crop: { x: 0.02, y: 0.06, w: 0.28, h: 0.37 },
  },
  {
    id: "top-right",
    label: "Top Right",
    crop: { x: 0.7, y: 0.06, w: 0.28, h: 0.37 },
  },
];

function extractYouTubeVideoId(rawUrl: string): string | null {
  if (!rawUrl) return null;
  const match = rawUrl.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/,
  );
  return match && match[1] ? match[1] : null;
}
type DragMode = "move" | "nw" | "ne" | "sw" | "se";
export function LayoutClipSelector({
  layout,
  setLayout,
  url,
  facecamCrop,
  setFacecamCrop,
}: LayoutClipSelectorProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [frameUrl, setFrameUrl] = useState<string | null>(null);
  const [isFetchingFrame, setIsFetchingFrame] = useState<boolean>(false);
  const [frameError, setFrameError] = useState<string>("");
  const [dragState, setDragState] = useState<{
    mode: DragMode;
    startClientX: number;
    startClientY: number;
    initialCrop: FacecamCrop;
  } | null>(null);

  const videoId = useMemo(() => extractYouTubeVideoId(url), [url]);
  const fetchVideoFrame = async (targetUrl: string, signal?: AbortSignal) => {
    setIsFetchingFrame(true);
    setFrameError("");
    try {
      const res = await fetch("/api/preview-frame", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: targetUrl }),
        signal,
      });
      const data = await res.json();
      if (!res.ok || !data.frameUrl) {
        throw new Error(data.error || "Gagal mengambil frame video");
      }
      setFrameUrl(data.frameUrl);
    } catch (err: unknown) {
      if (err instanceof Error && err.name === "AbortError") return;
      setFrameError(
        err instanceof Error ? err.message : "Gagal memuat preview video",
      );
      setFrameUrl(null);
    } finally {
      setIsFetchingFrame(false);
    }
  };

  useEffect(() => {
    if (!videoId || layout !== "splitPotrait") {
      if (!videoId) {
        setFrameUrl(null);
        setFrameError("");
      }
      return;
    }

    const controller = new AbortController();
    fetchVideoFrame(url, controller.signal);
    return () => controller.abort();
  }, [videoId, layout]);

  const handlePointerMove = (clientX: number, clientY: number) => {
    if (!dragState || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const dx = (clientX - dragState.startClientX) / rect.width;
    const dy = (clientY - dragState.startClientY) / rect.height;
    const init = dragState.initialCrop;

    if (dragState.mode === "move") {
      const nextX = Math.max(0, Math.min(1 - init.w, init.x + dx));
      const nextY = Math.max(0, Math.min(1 - init.h, init.y + dy));
      setFacecamCrop({
        x: Number(nextX.toFixed(4)),
        y: Number(nextY.toFixed(4)),
        w: init.w,
        h: init.h,
      });
      return;
    }

    const minW = 0.12;
    let nextX = init.x;
    let nextY = init.y;
    let nextW = init.w;

    if (dragState.mode === "se") {
      nextW = init.w + dx;
      const maxWByRight = 1 - init.x;
      const maxWByBottom = (1 - init.y) * NORMALIZED_ASPECT_RATIO;
      nextW = Math.max(minW, Math.min(nextW, maxWByRight, maxWByBottom));
    } else if (dragState.mode === "sw") {
      nextW = init.w - dx;
      const maxWByLeft = init.x + init.w;
      const maxWByBottom = (1 - init.y) * NORMALIZED_ASPECT_RATIO;
      nextW = Math.max(minW, Math.min(nextW, maxWByLeft, maxWByBottom));
      nextX = init.x + init.w - nextW;
    } else if (dragState.mode === "ne") {
      nextW = init.w + dx;
      const maxWByRight = 1 - init.x;
      const maxWByTop = (init.y + init.h) * NORMALIZED_ASPECT_RATIO;
      nextW = Math.max(minW, Math.min(nextW, maxWByRight, maxWByTop));
      const nextH = nextW / NORMALIZED_ASPECT_RATIO;
      nextY = init.y + init.h - nextH;
    } else if (dragState.mode === "nw") {
      nextW = init.w - dx;
      const maxWByLeft = init.x + init.w;
      const maxWByTop = (init.y + init.h) * NORMALIZED_ASPECT_RATIO;
      nextW = Math.max(minW, Math.min(nextW, maxWByLeft, maxWByTop));
      const nextH = nextW / NORMALIZED_ASPECT_RATIO;
      nextX = init.x + init.w - nextW;
      nextY = init.y + init.h - nextH;
    }

    const nextH = nextW / NORMALIZED_ASPECT_RATIO;

    setFacecamCrop({
      x: Number(Math.max(0, nextX).toFixed(4)),
      y: Number(Math.max(0, nextY).toFixed(4)),
      w: Number(nextW.toFixed(4)),
      h: Number(nextH.toFixed(4)),
    });
  };

  const startDrag = (e: React.PointerEvent, mode: DragMode) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragState({
      mode,
      startClientX: e.clientX,
      startClientY: e.clientY,
      initialCrop: { ...facecamCrop },
    });
  };

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-bold text-neutral-900 tracking-tight">
        Layout Clip
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <button
          type="button"
          onClick={() => setLayout("centerPotrait")}
          className={`bg-white border rounded-3xl p-8 flex flex-col items-center justify-between h-56 transition-all ${
            layout === "centerPotrait"
              ? "border-neutral-950 ring-2 ring-neutral-950 shadow-md"
              : "border-neutral-300 hover:border-neutral-400 shadow-sm"
          }`}
        >
          <div className="flex-1 flex items-center justify-center">
            <div className="w-14 h-24 bg-neutral-600 rounded-xl shadow-inner" />
          </div>
          <span className="text-xs font-semibold text-neutral-800">
            Center Potrait
          </span>
        </button>

        <button
          type="button"
          onClick={() => setLayout("landscape")}
          className={`bg-white border rounded-3xl p-8 flex flex-col items-center justify-between h-56 transition-all ${
            layout === "landscape"
              ? "border-neutral-950 ring-2 ring-neutral-950 shadow-md"
              : "border-neutral-300 hover:border-neutral-400 shadow-sm"
          }`}
        >
          <div className="flex-1 flex items-center justify-center">
            <div className="w-28 h-16 bg-neutral-600 rounded-xl shadow-inner" />
          </div>
          <span className="text-xs font-semibold text-neutral-800">
            Landscape
          </span>
        </button>

        <button
          type="button"
          onClick={() => setLayout("splitPotrait")}
          className={`bg-white border rounded-3xl p-8 flex flex-col items-center justify-between h-56 transition-all ${
            layout === "splitPotrait"
              ? "border-neutral-950 ring-2 ring-neutral-950 shadow-md"
              : "border-neutral-300 hover:border-neutral-400 shadow-sm"
          }`}
        >
          <div className="flex-1 flex items-center justify-center">
            <div className="w-14 h-24 rounded-xl overflow-hidden flex flex-col shadow-inner">
              <div className="h-10 bg-neutral-900 border-b border-neutral-700" />
              <div className="flex-1 bg-neutral-500" />
            </div>
          </div>
          <span className="text-xs font-semibold text-neutral-800">
            Split Potrait
          </span>
        </button>
      </div>

      {layout === "splitPotrait" && (
        <div className="pt-2 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h3 className="text-sm font-bold text-neutral-900 inline-flex items-center gap-2">
              <Camera className="w-4 h-4 text-neutral-700" />
              Facecam Area Crop
            </h3>

            <div className="flex flex-wrap items-center gap-1.5">
              {CORNER_PRESETS.map((preset) => (
                <Button
                  key={preset.id}
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setFacecamCrop(preset.crop)}
                  className="rounded-full px-3.5 text-xs font-semibold"
                >
                  {preset.label}
                </Button>
              ))}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setFacecamCrop(DEFAULT_FACECAM_CROP)}
                className="rounded-full px-3.5 text-xs font-semibold gap-1.5"
                title="Reset posisi default"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </Button>
              {videoId && (
                <Button
                  type="button"
                  variant="secondary"
                  size="icon-sm"
                  onClick={() => fetchVideoFrame(url)}
                  disabled={isFetchingFrame}
                  className="rounded-full border border-neutral-200"
                  title="Ambil ulang frame dari video"
                >
                  <RefreshCw
                    className={`w-3 h-3 ${isFetchingFrame ? "animate-spin" : ""}`}
                  />
                </Button>
              )}
            </div>
          </div>

          <AspectRatio
            ratio={16 / 9}
            className="rounded-3xl bg-white border border-neutral-300 overflow-hidden select-none touch-none shadow-sm"
          >
            <div
              ref={stageRef}
              onPointerMove={(e) => {
                if (dragState) {
                  handlePointerMove(e.clientX, e.clientY);
                }
              }}
              onPointerUp={() => setDragState(null)}
              onPointerCancel={() => setDragState(null)}
              className="relative w-full h-full"
            >
              {isFetchingFrame ? (
                <div className="relative w-full h-full">
                  <Skeleton className="w-full h-full rounded-none bg-neutral-100" />
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4 gap-2">
                    <Loader2 className="w-6 h-6 text-neutral-800 animate-spin" />
                    <span className="text-sm font-semibold text-neutral-800">
                      Mengambil frame asli dari video...
                    </span>
                  </div>
                </div>
              ) : frameUrl ? (
                <img
                  src={frameUrl}
                  alt="YouTube Video Frame Preview"
                  className="w-full h-full object-cover pointer-events-none"
                />
              ) : (
                <div className="w-full h-full bg-white flex flex-col items-center justify-start pt-16 text-center px-6">
                  <span className="text-sm font-semibold text-neutral-900">
                    16:9 Video Frame Preview
                  </span>
                  <span className="text-sm text-neutral-600 mt-1 max-w-md">
                    {frameError
                      ? `Gagal memuat frame: ${frameError}`
                      : "Tempelkan link YouTube di atas untuk memuat frame video asli sebagai acuan posisi facecam"}
                  </span>
                </div>
              )}

              <div
                style={{ left: "19%", width: "62%" }}
                className={`absolute inset-y-0 z-10 border-x border-dashed pointer-events-none flex items-start justify-center pt-3 ${
                  frameUrl
                    ? "border-white/40 bg-white/[0.03]"
                    : "border-neutral-300 bg-neutral-50/40"
                }`}
              ></div>

              <div
                onPointerDown={(e) => startDrag(e, "move")}
                style={{
                  left: `${facecamCrop.x * 100}%`,
                  top: `${facecamCrop.y * 100}%`,
                  width: `${facecamCrop.w * 100}%`,
                  height: `${facecamCrop.h * 100}%`,
                }}
                className={`absolute border-2 border-amber-400 bg-amber-400/20 cursor-move flex items-center justify-center ${
                  frameUrl ? "shadow-[0_0_0_9999px_rgba(0,0,0,0.4)]" : ""
                }`}
              >
                <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-amber-400 hover:bg-amber-400 text-black text-xs font-extrabold tracking-wide shadow border-0">
                  <Move className="w-3 h-3 text-black" />
                  FACECAM
                </div>
                <div
                  onPointerDown={(e) => startDrag(e, "nw")}
                  className="absolute -top-1.5 -left-1.5 w-3.5 h-3.5 rounded-full bg-white border-2 border-amber-500 cursor-nwse-resize shadow"
                />
                <div
                  onPointerDown={(e) => startDrag(e, "ne")}
                  className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 rounded-full bg-white border-2 border-amber-500 cursor-nesw-resize shadow"
                />
                <div
                  onPointerDown={(e) => startDrag(e, "sw")}
                  className="absolute -bottom-1.5 -left-1.5 w-3.5 h-3.5 rounded-full bg-white border-2 border-amber-500 cursor-nesw-resize shadow"
                />
                <div
                  onPointerDown={(e) => startDrag(e, "se")}
                  className="absolute -bottom-1.5 -right-1.5 w-3.5 h-3.5 rounded-full bg-white border-2 border-amber-500 cursor-nwse-resize shadow"
                />
              </div>
            </div>
          </AspectRatio>
        </div>
      )}
    </section>
  );
}
