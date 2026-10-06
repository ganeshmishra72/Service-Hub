// components/provider/ProviderMediaViewer.tsx
"use client";

import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  FiChevronLeft,
  FiChevronRight,
  FiImage,
  FiMaximize2,
  FiPlay,
  FiRotateCcw,
  FiVideo,
  FiX,
  FiZoomIn,
  FiZoomOut,
} from "react-icons/fi";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { RequestMedia } from "./Providerrequests";
import ProviderLayout from "./Layout";

interface ProviderMediaViewerProps {
  problem: string;
  description: string;
  media: RequestMedia[];
}

interface MediaFaceProps {
  item: RequestMedia;
  /** Larger icon and text for the fullscreen preview. */
  large?: boolean;
}

const ZOOM_MIN = 1;
const ZOOM_MAX = 3;
const ZOOM_STEP = 0.5;

const clampZoom = (value: number): number =>
  Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, value));

/** Shows the image if a URL exists, otherwise a neutral placeholder tile. */
function MediaFace({ item, large = false }: MediaFaceProps) {
  if (item.kind === "image" && item.src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={item.src}
        alt={item.label}
        draggable={false}
        className="h-full w-full select-none object-contain"
      />
    );
  }

  const Icon = item.kind === "video" ? FiVideo : FiImage;
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-slate-100 to-slate-200 text-slate-400 dark:from-white/5 dark:to-white/10 dark:text-neutral-500">
      <Icon className={large ? "h-16 w-16" : "h-10 w-10"} aria-hidden />
      <span className={large ? "text-base" : "text-sm"}>{item.label}</span>
      <span className="text-xs">Preview placeholder</span>
    </div>
  );
}

export default function ProviderMediaViewer({
  problem,
  description,
  media,
}: ProviderMediaViewerProps) {
  const [index, setIndex] = useState<number>(0);
  const [fullscreen, setFullscreen] = useState<boolean>(false);
  const [zoom, setZoom] = useState<number>(ZOOM_MIN);
  const [playing, setPlaying] = useState<boolean>(false);

  const total = media.length;
  const active: RequestMedia | undefined = media[index];
  const isImage = active?.kind === "image";

  const go = useCallback(
    (direction: 1 | -1): void => {
      if (total < 2) return;
      setIndex((prev) => (prev + direction + total) % total);
      setZoom(ZOOM_MIN);
      setPlaying(false);
    },
    [total],
  );

  const select = (next: number): void => {
    setIndex(next);
    setZoom(ZOOM_MIN);
    setPlaying(false);
  };

  const closeFullscreen = useCallback((): void => {
    setFullscreen(false);
    setZoom(ZOOM_MIN);
  }, []);

  // Fullscreen: keyboard controls and body scroll lock
  useEffect(() => {
    if (!fullscreen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") closeFullscreen();
      else if (event.key === "ArrowRight") go(1);
      else if (event.key === "ArrowLeft") go(-1);
      else if (event.key === "+" || event.key === "=")
        setZoom((z) => clampZoom(z + ZOOM_STEP));
      else if (event.key === "-") setZoom((z) => clampZoom(z - ZOOM_STEP));
      else if (event.key === "0") setZoom(ZOOM_MIN);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [fullscreen, closeFullscreen, go]);

  return (
    <ProviderLayout>
      <Card className="gap-6 rounded-3xl border-slate-200/70 bg-white/80 p-6 shadow-xl shadow-slate-200/50 backdrop-blur-xl sm:p-8 dark:border-white/10 dark:bg-neutral-900/70 dark:shadow-black/20">
      {/* Problem description */}
      <div className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-neutral-400">
          Customer problem
        </p>
        <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
          {problem}
        </h2>
        <p className="text-sm leading-relaxed text-slate-600 sm:text-base dark:text-neutral-300">
          {description}
        </p>
      </div>

      {/* Gallery */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold tracking-tight">
            Photos and video
          </h3>
          <Badge className="rounded-full bg-slate-100 text-slate-600 hover:bg-slate-100 dark:bg-white/10 dark:text-neutral-300">
            {total} uploaded
          </Badge>
        </div>

        {!active ? (
          <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-slate-300 px-6 py-10 text-center dark:border-white/15">
            <FiImage className="h-6 w-6 text-slate-400" aria-hidden />
            <p className="text-sm text-slate-500 dark:text-neutral-400">
              The customer did not upload any photos or video.
            </p>
          </div>
        ) : (
          <>
            {/* Main stage */}
            <div className="group relative aspect-video overflow-hidden rounded-2xl bg-slate-100 ring-1 ring-slate-200 dark:bg-white/5 dark:ring-white/10">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={active.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="absolute inset-0"
                >
                  {active.kind === "video" ? (
                    playing && active.src ? (
                      <video
                        src={active.src}
                        controls
                        autoPlay
                        aria-label={active.label}
                        className="h-full w-full bg-black object-contain"
                      />
                    ) : (
                      <div className="relative h-full w-full">
                        <MediaFace item={active} />
                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-900/25">
                          <motion.button
                            type="button"
                            whileHover={{ scale: 1.08 }}
                            whileTap={{ scale: 0.94 }}
                            onClick={() => setPlaying(true)}
                            aria-label={`Play ${active.label}`}
                            className="flex h-16 w-16 items-center justify-center rounded-full bg-white/90 text-indigo-600 shadow-xl outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/40"
                          >
                            <FiPlay className="ml-1 h-7 w-7" />
                          </motion.button>
                          {playing && !active.src && (
                            <p
                              role="status"
                              className="rounded-full bg-slate-900/70 px-4 py-1.5 text-xs text-white"
                            >
                              Video playback appears here once a file is attached.
                            </p>
                          )}
                          {/* chnages todo : add active duration */}
                        </div>
                        {true && (
                          <span className="absolute bottom-3 right-3 rounded-md bg-slate-900/70 px-2 py-0.5 text-xs font-medium text-white">
                            {2}
                          </span>
                        )}
                      </div>
                    )
                  ) : (
                    <button
                      type="button"
                      onClick={() => setFullscreen(true)}
                      aria-label={`Open ${active.label} in fullscreen`}
                      className="block h-full w-full cursor-zoom-in outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-indigo-500/40"
                    >
                      <MediaFace item={active} />
                    </button>
                  )}
                </motion.div>
              </AnimatePresence>

              {/* Caption + counter */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-slate-900/60 to-transparent px-4 pb-3 pt-10">
                <span className="truncate text-sm font-medium text-white">
                  {active.label}
                </span>
                <span className="text-xs text-white/80">
                  {index + 1} / {total}
                </span>
              </div>

              {/* Controls */}
              <Button
                type="button"
                size="icon"
                variant="secondary"
                onClick={() => setFullscreen(true)}
                aria-label="Open fullscreen preview"
                className="absolute right-3 top-3 h-10 w-10 rounded-xl bg-white/90 text-slate-700 shadow-md hover:bg-white"
              >
                <FiMaximize2 className="h-4 w-4" />
              </Button>
              {total > 1 && (
                <>
                  <Button
                    type="button"
                    size="icon"
                    variant="secondary"
                    onClick={() => go(-1)}
                    aria-label="Previous item"
                    className="absolute left-3 top-1/2 h-10 w-10 -translate-y-1/2 rounded-full bg-white/90 text-slate-700 shadow-md hover:bg-white"
                  >
                    <FiChevronLeft className="h-5 w-5" />
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="secondary"
                    onClick={() => go(1)}
                    aria-label="Next item"
                    className="absolute right-3 top-1/2 h-10 w-10 -translate-y-1/2 rounded-full bg-white/90 text-slate-700 shadow-md hover:bg-white"
                  >
                    <FiChevronRight className="h-5 w-5" />
                  </Button>
                </>
              )}
            </div>

            {/* Thumbnails */}
            {total > 1 && (
              <ul
                aria-label="Media thumbnails"
                className="flex gap-3 overflow-x-auto pb-1"
              >
                {media.map((item, itemIndex) => {
                  const current = itemIndex === index;
                  return (
                    <li key={item.id} className="shrink-0">
                      <button
                        type="button"
                        onClick={() => select(itemIndex)}
                        aria-label={`Show ${item.label}`}
                        aria-current={current ? "true" : undefined}
                        className={`relative flex h-16 w-24 items-center justify-center overflow-hidden rounded-xl bg-slate-100 text-slate-400 outline-none ring-2 transition focus-visible:ring-indigo-500 dark:bg-white/5 dark:text-neutral-500 ${
                          current
                            ? "ring-indigo-500"
                            : "ring-transparent hover:ring-slate-300 dark:hover:ring-white/20"
                        }`}
                      >
                        {item.kind === "image" && item.src ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.src}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        ) : item.kind === "video" ? (
                          <FiVideo className="h-5 w-5" aria-hidden />
                        ) : (
                          <FiImage className="h-5 w-5" aria-hidden />
                        )}
                        {item.kind === "video" && (
                          <span className="absolute bottom-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-slate-900/70 text-white">
                            <FiPlay className="ml-0.5 h-2.5 w-2.5" />
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        )}
      </div>

      {/* Fullscreen preview (portal: the blurred card would otherwise trap position: fixed) */}
      {typeof document !== "undefined" &&
        createPortal(
      <AnimatePresence>
        {fullscreen && active && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`${active.label}, fullscreen preview`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-[60] flex flex-col bg-black/95"
          >
            <div className="flex items-center justify-between gap-3 px-4 py-3 text-white sm:px-6">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{active.label}</p>
                <p className="text-xs text-white/60">
                  {index + 1} of {total}
                </p>
              </div>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                autoFocus
                onClick={closeFullscreen}
                aria-label="Close fullscreen preview"
                className="h-11 w-11 rounded-xl text-white hover:bg-white/10 hover:text-white"
              >
                <FiX className="h-5 w-5" />
              </Button>
            </div>

            <div
              className="relative flex flex-1 items-center justify-center overflow-hidden px-4"
              onWheel={(event) => {
                if (!isImage) return;
                setZoom((z) => clampZoom(z + (event.deltaY < 0 ? 0.25 : -0.25)));
              }}
            >
              {active.kind === "video" ? (
                <div className="relative aspect-video w-full max-w-5xl overflow-hidden rounded-2xl">
                  {active.src ? (
                    <video
                      src={active.src}
                      controls
                      autoPlay
                      aria-label={active.label}
                      className="h-full w-full bg-black object-contain"
                    />
                  ) : (
                    <>
                      <MediaFace item={active} large />
                      <div className="absolute inset-0 flex items-center justify-center bg-slate-900/30">
                        <span className="flex h-20 w-20 items-center justify-center rounded-full bg-white/90 text-indigo-600 shadow-xl">
                          <FiPlay className="ml-1 h-9 w-9" />
                        </span>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <motion.div
                  drag={zoom > 1}
                  dragMomentum={false}
                  animate={{
                    scale: zoom,
                    ...(zoom === ZOOM_MIN ? { x: 0, y: 0 } : {}),
                  }}
                  transition={{ type: "spring", stiffness: 260, damping: 28 }}
                  onDoubleClick={() =>
                    setZoom((z) => (z > ZOOM_MIN ? ZOOM_MIN : 2))
                  }
                  className={`aspect-video w-full max-w-5xl overflow-hidden rounded-2xl ${
                    zoom > 1 ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in"
                  }`}
                >
                  <MediaFace item={active} large />
                </motion.div>
              )}

              {total > 1 && (
                <>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    onClick={() => go(-1)}
                    aria-label="Previous item"
                    className="absolute left-3 top-1/2 h-12 w-12 -translate-y-1/2 rounded-full bg-white/10 text-white hover:bg-white/20 hover:text-white"
                  >
                    <FiChevronLeft className="h-6 w-6" />
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    onClick={() => go(1)}
                    aria-label="Next item"
                    className="absolute right-3 top-1/2 h-12 w-12 -translate-y-1/2 rounded-full bg-white/10 text-white hover:bg-white/20 hover:text-white"
                  >
                    <FiChevronRight className="h-6 w-6" />
                  </Button>
                </>
              )}
            </div>

            <div className="flex items-center justify-center gap-2 px-4 py-4">
              {isImage ? (
                <div
                  role="group"
                  aria-label="Zoom controls"
                  className="flex items-center gap-1 rounded-2xl bg-white/10 p-1.5 text-white"
                >
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    disabled={zoom <= ZOOM_MIN}
                    onClick={() => setZoom((z) => clampZoom(z - ZOOM_STEP))}
                    aria-label="Zoom out"
                    className="h-10 w-10 rounded-xl text-white hover:bg-white/10 hover:text-white"
                  >
                    <FiZoomOut className="h-4 w-4" />
                  </Button>
                  <span
                    aria-live="polite"
                    className="min-w-14 text-center text-sm tabular-nums"
                  >
                    {Math.round(zoom * 100)}%
                  </span>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    disabled={zoom >= ZOOM_MAX}
                    onClick={() => setZoom((z) => clampZoom(z + ZOOM_STEP))}
                    aria-label="Zoom in"
                    className="h-10 w-10 rounded-xl text-white hover:bg-white/10 hover:text-white"
                  >
                    <FiZoomIn className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    disabled={zoom === ZOOM_MIN}
                    onClick={() => setZoom(ZOOM_MIN)}
                    aria-label="Reset zoom"
                    className="h-10 w-10 rounded-xl text-white hover:bg-white/10 hover:text-white"
                  >
                    <FiRotateCcw className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <p className="text-sm text-white/60">Video preview</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>,
          document.body,
        )}
    </Card>
    </ProviderLayout>
  );
}
