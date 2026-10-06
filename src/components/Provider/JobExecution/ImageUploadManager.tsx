// components/Provider/JobExecution/ImageUploadManager.tsx
"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  FiCamera,
  FiUploadCloud,
  FiUpload,
  FiEye,
  FiTrash2,
  FiRefreshCw,
  FiZoomIn,
  FiZoomOut,
  FiRotateCw,
  FiX,
  FiCheckCircle,
  FiImage,
  FiInfo,
  FiMaximize2,
  FiColumns,
} from "react-icons/fi";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { JobImageItem } from "@/types/jobExecution";
import toast from "react-hot-toast";

interface ImageUploadManagerProps {
  images: JobImageItem[];
  onAddImage: (image: JobImageItem) => void;
  onDeleteImage: (id: string) => void;
  onReplaceImage: (id: string, newImage: Partial<JobImageItem>) => void;
}

type ActivePhase = "before" | "after";

export default function ImageUploadManager({
  images,
  onAddImage,
  onDeleteImage,
  onReplaceImage,
}: ImageUploadManagerProps) {
  const [activePhase, setActivePhase] = useState<ActivePhase>("before");
  const [previewItem, setPreviewItem] = useState<JobImageItem | null>(null);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [rotation, setRotation] = useState(0);

  // Upload progress state
  const [uploadingPhase, setUploadingPhase] = useState<ActivePhase | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadingName, setUploadingName] = useState("");

  // Target item for replace action
  const [replacingItemId, setReplacingItemId] = useState<string | null>(null);

  // Hidden file inputs
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const beforeImages = images.filter((img) => img.phase === "before");
  const afterImages = images.filter((img) => img.phase === "after");
  const currentImages = activePhase === "before" ? beforeImages : afterImages;

  // Simulate progress bar upload
  const simulateUpload = (
    fileName: string,
    fileUrl: string,
    targetPhase: ActivePhase,
    replaceId?: string
  ) => {
    setUploadingPhase(targetPhase);
    setUploadingName(fileName);
    setUploadProgress(10);

    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 90) {
          clearInterval(interval);
          setTimeout(() => {
            if (replaceId) {
              onReplaceImage(replaceId, {
                name: fileName,
                url: fileUrl,
                timestamp: new Date().toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                }),
              });
              toast.success(`Photo replaced in ${targetPhase} service`);
            } else {
              const newImg: JobImageItem = {
                id: `img-${Date.now()}`,
                phase: targetPhase,
                name: fileName,
                url: fileUrl,
                timestamp: new Date().toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                }),
              };
              onAddImage(newImg);
              toast.success(`Photo added to ${targetPhase} service`);
            }
            setUploadingPhase(null);
            setUploadProgress(0);
            setReplacingItemId(null);
          }, 350);
          return 100;
        }
        return prev + 25;
      });
    }, 180);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (uploadEvent) => {
      const result = uploadEvent.target?.result as string;
      simulateUpload(file.name, result, activePhase, replacingItemId || undefined);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const triggerCamera = (replaceId?: string) => {
    if (replaceId) setReplacingItemId(replaceId);
    else setReplacingItemId(null);
    cameraInputRef.current?.click();
  };

  const triggerUpload = (replaceId?: string) => {
    if (replaceId) setReplacingItemId(replaceId);
    else setReplacingItemId(null);
    fileInputRef.current?.click();
  };

  // Sample quick capture generator (useful when running on desktop without webcam)
  const handleQuickSampleCapture = (replaceId?: string) => {
    const sampleUrls = [
      "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1621905251918-48416bd8575a?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80",
    ];
    const chosenUrl = sampleUrls[Math.floor(Math.random() * sampleUrls.length)];
    const chosenName = `${activePhase === "before" ? "Before" : "After"} Inspection #${
      currentImages.length + 1
    }.jpg`;
    simulateUpload(chosenName, chosenUrl, activePhase, replaceId);
  };

  const handleOpenPreview = (item: JobImageItem) => {
    setPreviewItem(item);
    setZoomLevel(1);
    setRotation(0);
  };

  const handleClosePreview = () => {
    setPreviewItem(null);
    setZoomLevel(1);
    setRotation(0);
  };

  return (
    <Card className="rounded-3xl border-slate-200/80 bg-white/90 p-6 shadow-xl shadow-slate-200/40 backdrop-blur-xl sm:p-7 dark:border-white/10 dark:bg-neutral-900/80 dark:shadow-black/20">
      {/* Hidden Inputs for Camera and File Upload */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
      />
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Header and Phase Tabs */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-neutral-50 sm:text-2xl">
              Job Proof & Photos
            </h2>
            <Badge className="bg-indigo-100 text-indigo-800 hover:bg-indigo-100 dark:bg-indigo-500/20 dark:text-indigo-300">
              {images.length} Total Uploaded
            </Badge>
          </div>
          <p className="text-sm text-slate-500 dark:text-neutral-400">
            Upload verified photos before starting and after completing service.
          </p>
        </div>

        {/* Before / After Switcher Tabs */}
        <div className="flex rounded-2xl border border-slate-200 bg-slate-100/80 p-1.5 dark:border-white/10 dark:bg-white/5">
          <button
            type="button"
            onClick={() => setActivePhase("before")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
              activePhase === "before"
                ? "bg-white text-indigo-700 shadow-sm dark:bg-neutral-800 dark:text-indigo-300"
                : "text-slate-600 hover:text-slate-900 dark:text-neutral-400 dark:hover:text-neutral-100"
            }`}
          >
            <span>Before Service</span>
            <span
              className={`rounded-full px-2 py-0.5 text-xs ${
                activePhase === "before"
                  ? "bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-300"
                  : "bg-slate-200 text-slate-600 dark:bg-white/10 dark:text-neutral-400"
              }`}
            >
              {beforeImages.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActivePhase("after")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
              activePhase === "after"
                ? "bg-white text-emerald-700 shadow-sm dark:bg-neutral-800 dark:text-emerald-300"
                : "text-slate-600 hover:text-slate-900 dark:text-neutral-400 dark:hover:text-neutral-100"
            }`}
          >
            <span>After Service</span>
            <span
              className={`rounded-full px-2 py-0.5 text-xs ${
                activePhase === "after"
                  ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300"
                  : "bg-slate-200 text-slate-600 dark:bg-white/10 dark:text-neutral-400"
              }`}
            >
              {afterImages.length}
            </span>
          </button>
        </div>
      </div>

      {/* Upload Action Strip */}
      <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-indigo-100 bg-indigo-50/50 p-4 dark:border-indigo-500/20 dark:bg-indigo-500/5">
        <div className="flex flex-1 items-center gap-2 text-sm font-medium text-slate-700 dark:text-neutral-200">
          <FiInfo className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          <span>
            Adding to:{" "}
            <strong className="capitalize text-indigo-700 dark:text-indigo-300">
              {activePhase} Service
            </strong>{" "}
            (Capture equipment condition clearly)
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Camera CTA */}
          <Button
            type="button"
            onClick={() => triggerCamera()}
            className="h-10 gap-2 rounded-xl bg-indigo-600 px-4 text-xs font-bold text-white shadow-md shadow-indigo-600/20 hover:bg-indigo-700 sm:text-sm"
          >
            <FiCamera className="h-4 w-4" />
            Camera
          </Button>

          {/* Upload CTA */}
          <Button
            type="button"
            onClick={() => triggerUpload()}
            variant="outline"
            className="h-10 gap-2 rounded-xl border-indigo-200 bg-white px-4 text-xs font-bold text-indigo-700 hover:bg-indigo-50 sm:text-sm dark:border-indigo-500/30 dark:bg-neutral-900 dark:text-indigo-300"
          >
            <FiUploadCloud className="h-4 w-4" />
            Upload File
          </Button>

          {/* Quick Demo Capture CTA */}
          <Button
            type="button"
            onClick={() => handleQuickSampleCapture()}
            variant="ghost"
            className="h-10 gap-1.5 rounded-xl text-xs text-slate-600 hover:bg-white/80 dark:text-neutral-400 dark:hover:bg-white/10"
          >
            <FiRefreshCw className="h-3.5 w-3.5" />
            Simulate Snap
          </Button>
        </div>
      </div>

      {/* Upload Progress Bar (when active) */}
      <AnimatePresence>
        {uploadingPhase && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 overflow-hidden rounded-2xl border border-indigo-200 bg-indigo-50/80 p-4 dark:border-indigo-500/30 dark:bg-indigo-500/10"
          >
            <div className="flex items-center justify-between text-xs font-semibold text-indigo-900 dark:text-indigo-200">
              <span className="flex items-center gap-2">
                <FiUpload className="h-3.5 w-3.5 animate-bounce" />
                Uploading {uploadingName}...
              </span>
              <span>{uploadProgress}%</span>
            </div>

            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-indigo-200/80 dark:bg-indigo-900/40">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${uploadProgress}%` }}
                transition={{ duration: 0.2 }}
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-600 shadow-sm"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Grid of Uploaded Images */}
      <div className="mt-6">
        {currentImages.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 py-12 text-center dark:border-white/10">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-white/5 dark:text-neutral-500">
              <FiImage className="h-7 w-7" />
            </span>
            <h4 className="mt-3 text-base font-bold text-slate-800 dark:text-neutral-200">
              No {activePhase} service photos yet
            </h4>
            <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-neutral-400">
              Use the Camera or Upload buttons above to take clear photos of the equipment.
            </p>
            <div className="mt-4 flex gap-2">
              <Button
                size="sm"
                onClick={() => triggerCamera()}
                className="h-9 gap-1.5 rounded-xl bg-indigo-600 text-xs font-semibold text-white"
              >
                <FiCamera className="h-3.5 w-3.5" /> Open Camera
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleQuickSampleCapture()}
                className="h-9 gap-1.5 rounded-xl text-xs font-semibold"
              >
                Add Sample Photo
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
            {currentImages.map((img) => (
              <Card
                key={img.id}
                className="group relative overflow-hidden rounded-2xl border-slate-200 bg-white p-0 shadow-sm transition hover:shadow-md dark:border-white/10 dark:bg-neutral-900"
              >
                {/* Photo Thumbnail */}
                <div className="relative aspect-video w-full overflow-hidden bg-slate-100 dark:bg-neutral-950">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.url}
                    alt={img.name}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 transition group-hover:opacity-100" />

                  {/* Quick Action Overlay on Hover */}
                  <div className="absolute inset-x-2 bottom-2 flex items-center justify-between gap-1 opacity-0 transition group-hover:opacity-100">
                    <Button
                      size="sm"
                      onClick={() => handleOpenPreview(img)}
                      className="h-8 gap-1 rounded-lg bg-white/90 px-2.5 text-xs font-bold text-slate-800 backdrop-blur hover:bg-white"
                    >
                      <FiEye className="h-3.5 w-3.5" /> Preview
                    </Button>
                    <div className="flex items-center gap-1">
                      <Button
                        size="sm"
                        onClick={() => triggerUpload(img.id)}
                        className="h-8 rounded-lg bg-white/90 px-2 text-slate-700 backdrop-blur hover:bg-white"
                        title="Replace photo"
                      >
                        <FiRefreshCw className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => {
                          onDeleteImage(img.id);
                          toast.success("Photo removed");
                        }}
                        className="h-8 rounded-lg bg-rose-500/90 px-2 text-white backdrop-blur hover:bg-rose-600"
                        title="Delete photo"
                      >
                        <FiTrash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Details Footer */}
                <div className="p-3">
                  <div className="flex items-center justify-between">
                    <span className="truncate text-xs font-bold text-slate-800 dark:text-neutral-200">
                      {img.name}
                    </span>
                    <span className="shrink-0 text-[11px] text-slate-400">
                      {img.timestamp}
                    </span>
                  </div>
                  {img.notes && (
                    <p className="mt-1 line-clamp-1 text-[11px] text-slate-500 dark:text-neutral-400">
                      {img.notes}
                    </p>
                  )}

                  {/* Actions Bar for Mobile/Touch */}
                  <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2 sm:hidden dark:border-white/5">
                    <button
                      type="button"
                      onClick={() => handleOpenPreview(img)}
                      className="flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400"
                    >
                      <FiEye className="h-3 w-3" /> Preview
                    </button>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => triggerUpload(img.id)}
                        className="text-xs text-slate-500 hover:text-slate-800"
                      >
                        Replace
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteImage(img.id)}
                        className="text-xs text-rose-500 hover:text-rose-700"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox / Preview Modal */}
      <AnimatePresence>
        {previewItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex flex-col bg-black/95 p-4 sm:p-6"
          >
            {/* Top Bar */}
            <div className="flex items-center justify-between text-white">
              <div className="min-w-0">
                <h3 className="truncate text-base font-bold sm:text-lg">
                  {previewItem.name}
                </h3>
                <p className="text-xs text-white/60">
                  {previewItem.phase === "before" ? "Before Service" : "After Service"} •{" "}
                  {previewItem.timestamp}
                </p>
              </div>

              {/* Controls */}
              <div className="flex items-center gap-2">
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => setZoomLevel((z) => Math.min(z + 0.25, 3))}
                  className="h-10 w-10 text-white hover:bg-white/20"
                  title="Zoom In"
                >
                  <FiZoomIn className="h-5 w-5" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => setZoomLevel((z) => Math.max(z - 0.25, 0.75))}
                  className="h-10 w-10 text-white hover:bg-white/20"
                  title="Zoom Out"
                >
                  <FiZoomOut className="h-5 w-5" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => setRotation((r) => (r + 90) % 360)}
                  className="h-10 w-10 text-white hover:bg-white/20"
                  title="Rotate"
                >
                  <FiRotateCw className="h-5 w-5" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={handleClosePreview}
                  className="h-10 w-10 text-white hover:bg-white/20"
                  title="Close"
                >
                  <FiX className="h-6 w-6" />
                </Button>
              </div>
            </div>

            {/* Main Stage */}
            <div className="relative flex flex-1 items-center justify-center overflow-hidden py-4">
              <motion.div
                animate={{ scale: zoomLevel, rotate: rotation }}
                transition={{ type: "spring", stiffness: 300, damping: 25 }}
                className="max-h-full max-w-full"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewItem.url}
                  alt={previewItem.name}
                  className="max-h-[75vh] max-w-[90vw] rounded-2xl object-contain shadow-2xl"
                />
              </motion.div>
            </div>

            {/* Bottom Actions inside preview */}
            <div className="flex items-center justify-between border-t border-white/10 pt-3 text-white">
              <span className="text-xs text-white/70">
                Zoom: {Math.round(zoomLevel * 100)}%
              </span>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    handleClosePreview();
                    triggerUpload(previewItem.id);
                  }}
                  className="h-9 gap-1.5 rounded-xl border-white/20 bg-white/10 text-xs text-white hover:bg-white/20"
                >
                  <FiRefreshCw className="h-3.5 w-3.5" />
                  Replace Photo
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    const idToDelete = previewItem.id;
                    handleClosePreview();
                    onDeleteImage(idToDelete);
                    toast.success("Photo deleted");
                  }}
                  className="h-9 gap-1.5 rounded-xl bg-rose-600 text-xs text-white hover:bg-rose-700"
                >
                  <FiTrash2 className="h-3.5 w-3.5" />
                  Delete Photo
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}
