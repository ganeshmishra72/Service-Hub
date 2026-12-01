"use client";

import { useState, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  FiMic,
  FiCamera,
  FiVideo,
  FiUploadCloud,
  FiCheck,
  FiX,
  FiAlertCircle,
  FiCheckCircle,
  FiPlay,
  FiFileText,
  FiTool,
} from "react-icons/fi";
import { FlowHeader } from "./FlowHeader";
import { useFunnelService } from "@/hooks/ServiceHook";
import { setPendingProblemImage } from "@/lib/problemImageStore";

// Quick issue suggestions
const QUICK_TAGS = [
  "Not working at all",
  "Unusual noise / vibration",
  "Water leakage",
  "Power supply / trip issue",
  "Needs cleaning / maintenance",
  "Parts replacement needed",
];

// Maximum allowed sizes
const MAX_IMAGE_SIZE = 20 * 1024 * 1024; // 20MB
const MAX_VIDEO_SIZE = 50 * 1024 * 1024; // 50MB

interface MediaItem {
  id: string;
  file: File;
  url: string;
  type: "image" | "video";
  name: string;
  sizeFormatted: string;
  progress: number;
  status: "uploading" | "completed" | "error";
  errorMessage?: string;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function DescribeProblemContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const serviceId = searchParams.get("service");

  const { service: liveService } = useFunnelService(serviceId);
  const serviceName = liveService?.name ?? "Selected service";
  const servicePrice = liveService ? `From ₹${liveService.basePrice}` : "Price on inspection";

  // Form states
  const [description, setDescription] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [isRecording, setIsRecording] = useState(false);

  // Upload states
  const [mediaList, setMediaList] = useState<MediaItem[]>([]);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // File input refs
  const photoInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  // Tag click handler
  const handleTagToggle = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter((t) => t !== tag));
      setDescription((prev) =>
        prev.replace(new RegExp(`- ${tag}\\n?`, "g"), "").trim()
      );
    } else {
      setSelectedTags([...selectedTags, tag]);
      setDescription((prev) => (prev ? `${prev}\n- ${tag}` : `- ${tag}`));
    }
  };

  // Simulated voice transcription
  const handleVoiceRecord = () => {
    if (isRecording) {
      setIsRecording(false);
    } else {
      setIsRecording(true);
      setTimeout(() => {
        setDescription((prev) =>
          prev
            ? `${prev}\n- Urgently requires service inspection.`
            : "- Urgently requires service inspection."
        );
        setIsRecording(false);
      }, 2000);
    }
  };

  // Process files dropped or picked
  const processFiles = (files: FileList | File[]) => {
    setValidationError(null);
    const newItems: MediaItem[] = [];

    Array.from(files).forEach((file) => {
      const isImage = file.type.startsWith("image/");
      const isVideo = file.type.startsWith("video/");

      if (!isImage && !isVideo) {
        setValidationError(`"${file.name}" is not a valid photo or video file.`);
        return;
      }

      if (isImage && file.size > MAX_IMAGE_SIZE) {
        setValidationError(`Image "${file.name}" exceeds the 20MB limit.`);
        return;
      }

      if (isVideo && file.size > MAX_VIDEO_SIZE) {
        setValidationError(`Video "${file.name}" exceeds the 50MB limit.`);
        return;
      }

      const id = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
      const url = URL.createObjectURL(file);

      newItems.push({
        id,
        file,
        url,
        type: isImage ? "image" : "video",
        name: file.name,
        sizeFormatted: formatFileSize(file.size),
        progress: 15,
        status: "uploading",
      });
    });

    if (newItems.length > 0) {
      setMediaList((prev) => [...prev, ...newItems]);
      const firstImage = newItems.find((m) => m.type === "image");
      if (firstImage) {
        setPendingProblemImage(firstImage.file);
      }

      // Simulate upload progress animation
      newItems.forEach((item) => {
        let currentProgress = 15;
        const interval = setInterval(() => {
          currentProgress += Math.floor(Math.random() * 25) + 15;
          if (currentProgress >= 100) {
            currentProgress = 100;
            clearInterval(interval);
            setMediaList((prev) =>
              prev.map((m) =>
                m.id === item.id ? { ...m, progress: 100, status: "completed" } : m
              )
            );
          } else {
            setMediaList((prev) =>
              prev.map((m) => (m.id === item.id ? { ...m, progress: currentProgress } : m))
            );
          }
        }, 300);
      });
    }
  };

  // Drag & drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFiles(e.dataTransfer.files);
    }
  };

  // Remove media item
  const removeMedia = (id: string) => {
    setMediaList((prev) => prev.filter((m) => m.id !== id));
  };

  // Continue to next step
  const handleContinue = () => {
    const firstImage = mediaList.find((m) => m.type === "image");
    if (firstImage) {
      setPendingProblemImage(firstImage.file);
    }
    const params = new URLSearchParams();
    params.set("service", serviceId || "");
    const text = [description.trim(), ...selectedTags].filter(Boolean).join(" | ");
    if (text) params.set("description", text);
    router.push(`/request/ai-analysis?${params.toString()}`);
  };

  return (
    <div className="min-h-screen bg-white pb-32 dark:bg-neutral-950">
      <FlowHeader title="Describe Problem" step={2} totalSteps={7} />

      <main className="mx-auto max-w-3xl px-4 py-6 sm:px-6">
        {/* Selected Service Banner */}
        <div className="mb-6 flex items-center justify-between rounded-2xl border border-neutral-200/80 bg-neutral-50/50 p-4 dark:border-neutral-800 dark:bg-neutral-900/50">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FBF3DE] text-[#96730B] dark:bg-[#B8860B]/20 dark:text-[#E3B341]">
              <FiTool className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">Selected Service</p>
              <h2 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">{serviceName}</h2>
            </div>
          </div>
          <span className="rounded-lg bg-[#FBF3DE] px-3 py-1 text-xs font-semibold text-[#96730B] dark:bg-[#B8860B]/20 dark:text-[#E3B341]">
            {servicePrice}
          </span>
        </div>

        {/* Quick Problem Tag Selector */}
        <div className="mb-6">
          <label className="mb-2.5 block text-sm font-semibold text-neutral-800 dark:text-neutral-200">
            Common Issues (Tap to add)
          </label>
          <div className="flex flex-wrap gap-2">
            {QUICK_TAGS.map((tag) => {
              const isSelected = selectedTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => handleTagToggle(tag)}
                  className={`flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition-all ${
                    isSelected
                      ? "border-[#E3C56A] bg-[#FBF3DE] text-[#96730B] shadow-sm dark:bg-[#B8860B]/20 dark:text-[#E3B341]"
                      : "border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400 dark:hover:border-neutral-700"
                  }`}
                >
                  {isSelected && <FiCheck size={14} className="text-[#96730B] dark:text-[#E3B341]" />}
                  {tag}
                </button>
              );
            })}
          </div>
        </div>

        {/* Problem Description Textarea */}
        <div className="mb-8">
          <div className="mb-2.5 flex items-center justify-between">
            <label className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">
              Detail your problem
            </label>
            <span className="text-xs text-neutral-400">
              {description.length} / 500
            </span>
          </div>

          <div className="relative">
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value.slice(0, 500))}
              placeholder="Describe the issue in detail (e.g. AC is not cooling properly and leaking water from the right side)..."
              rows={4}
              className="w-full resize-none rounded-2xl border border-neutral-200 bg-white p-4 pr-12 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-[#E3C56A] focus:outline-none dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100"
            />

            {/* Voice Input Button */}
            <button
              type="button"
              onClick={handleVoiceRecord}
              title={isRecording ? "Stop listening" : "Speak problem description"}
              className={`absolute right-3.5 top-3.5 flex h-9 w-9 items-center justify-center rounded-xl transition-all ${
                isRecording
                  ? "animate-pulse bg-rose-500 text-white"
                  : "bg-neutral-100 text-neutral-600 hover:bg-[#FBF3DE] hover:text-[#96730B] dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-[#B8860B]/30 dark:hover:text-[#E3B341]"
              }`}
            >
              <FiMic size={18} />
            </button>
          </div>
          {isRecording && (
            <p className="mt-2 text-xs font-medium text-rose-500 animate-pulse">
              🎙️ Listening... Speak now to transcribe your problem description.
            </p>
          )}
        </div>

        {/* ================================================== */}
        {/* STEP 2 IN-DEPTH MEDIA UPLOAD SECTION (PHOTO & VIDEO) */}
        {/* ================================================== */}
        <div className="rounded-2xl border border-neutral-200 bg-neutral-50/30 p-5 dark:border-neutral-800 dark:bg-neutral-900/30">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
                Upload Photos & Videos
              </h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Visual proof helps service professionals diagnose the problem faster.
              </p>
            </div>
            <span className="rounded-full bg-neutral-200/70 px-2.5 py-1 text-[11px] font-medium text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
              Optional
            </span>
          </div>

          {/* Validation Alert */}
          {validationError && (
            <div className="mb-4 flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-400">
              <FiAlertCircle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
              <p className="flex-1">{validationError}</p>
              <button
                onClick={() => setValidationError(null)}
                className="text-rose-500 hover:text-rose-700 dark:hover:text-rose-300"
              >
                <FiX size={14} />
              </button>
            </div>
          )}

          {/* Drag and Drop Box */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition-all ${
              isDragging
                ? "border-[#E3C56A] bg-[#FBF3DE]/50 dark:bg-[#B8860B]/10"
                : "border-neutral-300 bg-white hover:border-[#E3C56A] hover:bg-neutral-50/80 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-[#E3B341]/50"
            }`}
          >
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#FBF3DE] text-[#96730B] dark:bg-[#B8860B]/20 dark:text-[#E3B341]">
              <FiUploadCloud size={24} />
            </div>

            <p className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">
              Drag & drop photos or videos here
            </p>
            <p className="mt-1 text-xs text-neutral-400">
              Supports JPG, PNG, MP4, MOV (Max 20MB photo, 50MB video)
            </p>

            {/* Quick Action Buttons */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
              {/* Photo Upload Button */}
              <button
                type="button"
                onClick={() => photoInputRef.current?.click()}
                className="flex items-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-3.5 py-2 text-xs font-medium text-neutral-700 shadow-sm transition hover:border-[#E3C56A] hover:text-[#96730B] dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200"
              >
                <FiCamera size={15} className="text-[#96730B] dark:text-[#E3B341]" />
                Upload Photo
              </button>

              {/* Video Upload Button */}
              <button
                type="button"
                onClick={() => videoInputRef.current?.click()}
                className="flex items-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-3.5 py-2 text-xs font-medium text-neutral-700 shadow-sm transition hover:border-[#E3C56A] hover:text-[#96730B] dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200"
              >
                <FiVideo size={15} className="text-[#96730B] dark:text-[#E3B341]" />
                Upload Video
              </button>

              {/* Camera Capture */}
              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                className="flex items-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-3.5 py-2 text-xs font-medium text-neutral-700 shadow-sm transition hover:border-[#E3C56A] hover:text-[#96730B] dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200"
              >
                <FiCamera size={15} className="text-[#96730B] dark:text-[#E3B341]" />
                Use Camera
              </button>
            </div>

            {/* Hidden Input Elements */}
            <input
              ref={photoInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && processFiles(e.target.files)}
            />
            <input
              ref={videoInputRef}
              type="file"
              accept="video/*"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && processFiles(e.target.files)}
            />
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*,video/*"
              capture="environment"
              className="hidden"
              onChange={(e) => e.target.files && processFiles(e.target.files)}
            />
          </div>

          {/* Media Preview Cards List */}
          {mediaList.length > 0 && (
            <div className="mt-5">
              <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                Uploaded Media ({mediaList.length})
              </h4>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <AnimatePresence>
                  {mediaList.map((item) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className="relative flex gap-3 overflow-hidden rounded-xl border border-neutral-200 bg-white p-3 shadow-sm dark:border-neutral-800 dark:bg-neutral-900"
                    >
                      {/* Media Thumbnail */}
                      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-neutral-100 dark:bg-neutral-800">
                        {item.type === "image" ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={item.url}
                            alt={item.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="relative h-full w-full">
                            <video src={item.url} className="h-full w-full object-cover" />
                            <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                              <FiPlay className="h-5 w-5 fill-white text-white" />
                            </div>
                          </div>
                        )}
                        <span className="absolute bottom-1 right-1 rounded bg-neutral-900/80 px-1 py-0.5 text-[9px] font-bold text-white uppercase">
                          {item.type}
                        </span>
                      </div>

                      {/* Info & Progress */}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-1">
                          <p className="truncate text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                            {item.name}
                          </p>
                          <button
                            type="button"
                            onClick={() => removeMedia(item.id)}
                            className="text-neutral-400 hover:text-rose-500"
                          >
                            <FiX size={15} />
                          </button>
                        </div>

                        <p className="mt-0.5 text-[11px] text-neutral-400">
                          {item.sizeFormatted}
                        </p>

                        {/* Upload progress bar */}
                        {item.status === "uploading" ? (
                          <div className="mt-2">
                            <div className="flex items-center justify-between text-[10px] text-neutral-500">
                              <span>Uploading...</span>
                              <span>{item.progress}%</span>
                            </div>
                            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
                              <div
                                className="h-full bg-[#E3C56A] transition-all duration-300"
                                style={{ width: `${item.progress}%` }}
                              />
                            </div>
                          </div>
                        ) : (
                          <div className="mt-2 flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                            <FiCheckCircle size={13} />
                            <span>Ready to attach</span>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Footer Navigation Bar */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-neutral-100 bg-white/95 backdrop-blur-md dark:border-neutral-800 dark:bg-neutral-950/95">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <button
            onClick={() => router.back()}
            className="rounded-xl border border-neutral-200 px-5 py-3 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-50 dark:border-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-900"
          >
            Back
          </button>
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={handleContinue}
            className="flex flex-1 items-center justify-center rounded-xl bg-[#E3C56A] px-6 py-3 text-sm font-semibold text-neutral-900 shadow-sm transition hover:bg-[#d8b857]"
          >
            Continue to Schedule
          </motion.button>
        </div>
      </div>
    </div>
  );
}

export function DescribeProblem() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm text-neutral-500">Loading problem details...</div>}>
      <DescribeProblemContent />
    </Suspense>
  );
}
