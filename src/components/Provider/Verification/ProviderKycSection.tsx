"use client";

import React, { useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import {
  FiAlertTriangle,
  FiCheckCircle,
  FiClock,
  FiDownload,
  FiEye,
  FiFileText,
  FiLock,
  FiRefreshCw,
  FiShield,
  FiTrash2,
  FiUploadCloud,
  FiX,
  FiXCircle,
} from "react-icons/fi";
import ProviderLayout from "@/components/Provider/Layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  useDeleteKycDocument,
  useProviderKycSummary,
  useUploadKycDocument,
} from "@/hooks/KycHooks";
import {
  ALLOWED_KYC_MIME_TYPES,
  downloadKycDocumentBlob,
  KYC_DOCUMENT_TYPE_OPTIONS,
  MAX_KYC_FILE_SIZE_BYTES,
  normalizeKycError,
  type KycDocumentResponse,
  type KycDocumentType,
} from "@/service/KycService";

function formatFileSize(bytes?: number | null): string {
  if (!bytes || bytes <= 0) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function statusChip(status: string) {
  switch (status?.toUpperCase()) {
    case "VERIFIED":
      return "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300";
    case "REJECTED":
      return "bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300";
    default:
      return "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300";
  }
}

export default function ProviderKycSection() {
  const summaryQuery = useProviderKycSummary();
  const uploadMutation = useUploadKycDocument();
  const deleteMutation = useDeleteKycDocument();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedType, setSelectedType] = useState<KycDocumentType>("AADHAAR");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [formError, setFormError] = useState<string | null>(null);

  const [previewDoc, setPreviewDoc] = useState<{
    doc: KycDocumentResponse;
    objectUrl: string;
    mimeType: string;
  } | null>(null);
  const [previewLoadingId, setPreviewLoadingId] = useState<string | null>(null);

  const summary = summaryQuery.data;
  const documents = summary?.documents ?? [];

  const existingByType = useMemo(() => {
    const map = new Map<string, KycDocumentResponse>();
    for (const d of documents) {
      map.set(d.documentType.toUpperCase(), d);
    }
    return map;
  }, [documents]);

  const selectedExistingDoc = existingByType.get(selectedType);
  const isSelectedTypeLockedVerified = selectedExistingDoc?.status === "VERIFIED";

  const handleFilePicked = (file: File | null) => {
    setFormError(null);
    if (!file) {
      setSelectedFile(null);
      return;
    }
    if (file.size === 0) {
      setFormError("Selected file is empty.");
      return;
    }
    if (file.size > MAX_KYC_FILE_SIZE_BYTES) {
      setFormError("File exceeds the 10 MB maximum upload limit.");
      return;
    }
    const mime = file.type.toLowerCase();
    const ext = file.name.split(".").pop()?.toLowerCase() || "";
    const allowedExt = ["pdf", "jpg", "jpeg", "png", "webp"].includes(ext);
    if (mime && !ALLOWED_KYC_MIME_TYPES.includes(mime) && !allowedExt) {
      setFormError("Unsupported file format. Upload PDF, JPEG, PNG, or WEBP.");
      return;
    }
    setSelectedFile(file);
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (isSelectedTypeLockedVerified) {
      setFormError("Verified documents cannot be modified or replaced.");
      return;
    }
    if (!selectedFile) {
      setFormError("Please select a PDF, JPG, PNG, or WEBP document to upload.");
      return;
    }

    setUploadProgress(0);
    try {
      await uploadMutation.mutateAsync({
        type: selectedType,
        file: selectedFile,
        onProgress: setUploadProgress,
      });
      toast.success(`${selectedType} uploaded securely to private cloud storage.`);
      setSelectedFile(null);
      setUploadProgress(0);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (err) {
      const msg = normalizeKycError(err, "Could not upload KYC document.");
      setFormError(msg);
      toast.error(msg);
    }
  };

  const handlePreview = async (doc: KycDocumentResponse) => {
    setPreviewLoadingId(doc.id);
    try {
      const { blob, contentType } = await downloadKycDocumentBlob(doc.downloadPath);
      const url = URL.createObjectURL(blob);
      setPreviewDoc({ doc, objectUrl: url, mimeType: contentType });
    } catch (err) {
      toast.error(normalizeKycError(err, "Failed to open private KYC document."));
    } finally {
      setPreviewLoadingId(null);
    }
  };

  const handleDownload = async (doc: KycDocumentResponse) => {
    setPreviewLoadingId(doc.id);
    try {
      const { blob } = await downloadKycDocumentBlob(doc.downloadPath);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = doc.originalFilename || `${doc.documentType.toLowerCase()}-kyc`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      toast.error(normalizeKycError(err, "Failed to download KYC document."));
    } finally {
      setPreviewLoadingId(null);
    }
  };

  const closePreview = () => {
    if (previewDoc?.objectUrl) {
      URL.revokeObjectURL(previewDoc.objectUrl);
    }
    setPreviewDoc(null);
  };

  const handleDelete = async (doc: KycDocumentResponse) => {
    try {
      await deleteMutation.mutateAsync(doc.id);
      toast.success("Document removed.");
    } catch (err) {
      toast.error(normalizeKycError(err, "Could not delete document."));
    }
  };

  return (
    <ProviderLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <Badge className="bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-300">
                <FiShield className="mr-1 h-3 w-3" /> Private Encrypted KYC Vault
              </Badge>
              {summary && (
                <Badge className={statusChip(summary.verificationStatus)}>
                  Profile: {summary.verificationStatus}
                </Badge>
              )}
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              KYC Verification &amp; Documents
            </h1>
            <p className="text-xs text-slate-500 dark:text-neutral-400 sm:text-sm">
              Upload your government identity documents securely. Files are validated on the server and stored in private cloud object storage.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => summaryQuery.refetch()}
            disabled={summaryQuery.isFetching}
            className="gap-2 rounded-xl"
          >
            <FiRefreshCw className={`h-4 w-4 ${summaryQuery.isFetching ? "animate-spin" : ""}`} />
            Refresh Status
          </Button>
        </div>

        {/* Summary KPI Strip */}
        {summary && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Card className="p-4 border-slate-200/80 bg-white/90 dark:border-white/10 dark:bg-neutral-900/80">
              <p className="text-[11px] font-semibold uppercase text-slate-400">Uploaded</p>
              <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">{summary.uploadedCount}</p>
            </Card>
            <Card className="p-4 border-amber-200/80 bg-amber-50/50 dark:border-amber-500/20 dark:bg-amber-950/20">
              <p className="text-[11px] font-semibold uppercase text-amber-600">Pending Review</p>
              <p className="mt-1 text-2xl font-bold text-amber-800 dark:text-amber-300">{summary.pendingCount}</p>
            </Card>
            <Card className="p-4 border-emerald-200/80 bg-emerald-50/50 dark:border-emerald-500/20 dark:bg-emerald-950/20">
              <p className="text-[11px] font-semibold uppercase text-emerald-600">Verified</p>
              <p className="mt-1 text-2xl font-bold text-emerald-800 dark:text-emerald-300">{summary.verifiedCount}</p>
            </Card>
            <Card className="p-4 border-rose-200/80 bg-rose-50/50 dark:border-rose-500/20 dark:bg-rose-950/20">
              <p className="text-[11px] font-semibold uppercase text-rose-600">Rejected</p>
              <p className="mt-1 text-2xl font-bold text-rose-800 dark:text-rose-300">{summary.rejectedCount}</p>
            </Card>
          </div>
        )}

        {/* Missing required checklist alert */}
        {summary && summary.missingRequiredDocuments.length > 0 && (
          <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 dark:border-amber-500/20 dark:bg-amber-950/20 dark:text-amber-200">
            <FiAlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            <div>
              <p className="font-bold">Missing Required KYC Documents</p>
              <p className="mt-0.5">
                Please upload the following required document(s) to complete verification:{" "}
                <strong className="font-mono">{summary.missingRequiredDocuments.join(", ")}</strong>.
              </p>
            </div>
          </div>
        )}

        {summaryQuery.isError && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-700 dark:border-rose-500/20 dark:bg-rose-950/20 dark:text-rose-300">
            {normalizeKycError(summaryQuery.error, "Could not load KYC verification data.")}
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Upload Form */}
          <Card className="lg:col-span-5 border-slate-200/80 bg-white/90 p-6 dark:border-white/10 dark:bg-neutral-900/80 space-y-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Upload KYC Document
              </h2>
              <p className="text-xs text-slate-500 dark:text-neutral-400">
                Supported formats: PDF, JPG, PNG, WEBP up to 10 MB.
              </p>
            </div>

            <form onSubmit={handleUploadSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-neutral-400">
                  Document Type
                </label>
                <select
                  value={selectedType}
                  onChange={(e) => {
                    setSelectedType(e.target.value as KycDocumentType);
                    setFormError(null);
                  }}
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-neutral-800"
                >
                  {KYC_DOCUMENT_TYPE_OPTIONS.map((opt) => {
                    const existing = existingByType.get(opt.value);
                    const suffix = existing ? ` (${existing.status})` : opt.required ? " *Required" : "";
                    return (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}{suffix}
                      </option>
                    );
                  })}
                </select>
                <p className="mt-1 text-[11px] text-slate-500">
                  {KYC_DOCUMENT_TYPE_OPTIONS.find((o) => o.value === selectedType)?.description}
                </p>
              </div>

              {isSelectedTypeLockedVerified ? (
                <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-800 dark:border-emerald-500/20 dark:bg-emerald-950/20 dark:text-emerald-300">
                  <FiLock className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    This document is already <strong>VERIFIED</strong> and locked against overwrites.
                  </span>
                </div>
              ) : (
                <>
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="cursor-pointer rounded-2xl border-2 border-dashed border-indigo-300 bg-indigo-50/40 p-6 text-center transition hover:border-indigo-500 dark:border-indigo-500/30 dark:bg-indigo-950/10"
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp"
                      onChange={(e) => handleFilePicked(e.target.files?.[0] || null)}
                      className="hidden"
                    />
                    <FiUploadCloud className="mx-auto h-9 w-9 text-indigo-600 dark:text-indigo-400" />
                    <p className="mt-2 text-xs font-bold text-slate-800 dark:text-neutral-200">
                      {selectedFile ? selectedFile.name : "Click to select PDF, JPG, PNG, or WEBP"}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      {selectedFile
                        ? `${formatFileSize(selectedFile.size)} ready for secure upload`
                        : "Stored privately — never exposed as public image URLs"}
                    </p>
                  </div>

                  {uploadMutation.isPending && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-semibold text-indigo-600">
                        <span>Encrypting &amp; uploading to private cloud...</span>
                        <span>{uploadProgress}%</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-neutral-800">
                        <div
                          className="h-full bg-indigo-600 transition-all duration-200"
                          style={{ width: `${uploadProgress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {formError && (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700 dark:border-rose-500/20 dark:bg-rose-950/30 dark:text-rose-300">
                      {formError}
                    </div>
                  )}

                  <Button
                    type="submit"
                    disabled={uploadMutation.isPending || !selectedFile}
                    className="h-11 w-full rounded-xl bg-indigo-600 font-semibold text-white hover:bg-indigo-700"
                  >
                    <FiUploadCloud className="mr-2 h-4 w-4" />
                    {uploadMutation.isPending
                      ? "Uploading..."
                      : selectedExistingDoc?.status === "REJECTED"
                      ? "Re-upload Rejected Document"
                      : "Upload Document Securely"}
                  </Button>
                </>
              )}
            </form>
          </Card>

          {/* Uploaded Documents List */}
          <Card className="lg:col-span-7 border-slate-200/80 bg-white/90 p-6 dark:border-white/10 dark:bg-neutral-900/80 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-white/5">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Uploaded Documents
              </h2>
              <span className="text-xs text-slate-500">{documents.length} file(s)</span>
            </div>

            {summaryQuery.isLoading ? (
              <div className="space-y-3">
                {[0, 1].map((i) => (
                  <div key={i} className="h-20 animate-pulse rounded-2xl bg-slate-100 dark:bg-neutral-800" />
                ))}
              </div>
            ) : documents.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-500">
                <FiFileText className="mx-auto mb-2 h-8 w-8 text-slate-300" />
                No KYC documents uploaded yet. Upload your Aadhaar Card and PAN Card on the left to submit for verification.
              </div>
            ) : (
              <div className="space-y-3">
                {documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-white/[0.02] space-y-2.5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-slate-900 dark:text-white">
                            {doc.documentLabel || doc.documentType}
                          </span>
                          <Badge className={statusChip(doc.status)}>
                            {doc.status === "VERIFIED" && <FiCheckCircle className="mr-1 h-3 w-3" />}
                            {doc.status === "REJECTED" && <FiXCircle className="mr-1 h-3 w-3" />}
                            {doc.status === "PENDING" && <FiClock className="mr-1 h-3 w-3" />}
                            {doc.status}
                          </Badge>
                          {doc.required && (
                            <Badge variant="outline" className="text-[10px]">Required</Badge>
                          )}
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                          {doc.originalFilename || "kyc-document"} &middot; {formatFileSize(doc.fileSizeBytes)} &middot;{" "}
                          <span className="uppercase">{doc.storageProvider || "cloud"}</span>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={previewLoadingId === doc.id}
                          onClick={() => handlePreview(doc)}
                          className="h-8 rounded-lg text-xs"
                        >
                          <FiEye className="mr-1 h-3.5 w-3.5" />
                          {previewLoadingId === doc.id ? "Opening..." : "View"}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={previewLoadingId === doc.id}
                          onClick={() => handleDownload(doc)}
                          className="h-8 rounded-lg text-xs"
                          title="Download private KYC document"
                        >
                          <FiDownload className="mr-1 h-3.5 w-3.5" />
                          Download
                        </Button>

                        {doc.status === "REJECTED" && (
                          <Button
                            size="sm"
                            onClick={() => {
                              setSelectedType(doc.documentType as KycDocumentType);
                              fileInputRef.current?.click();
                            }}
                            className="h-8 rounded-lg bg-rose-600 text-xs text-white hover:bg-rose-700"
                          >
                            <FiUploadCloud className="mr-1 h-3.5 w-3.5" />
                            Re-upload
                          </Button>
                        )}

                        {doc.status !== "VERIFIED" && (
                          <Button
                            size="sm"
                            variant="ghost"
                            disabled={deleteMutation.isPending}
                            onClick={() => handleDelete(doc)}
                            aria-label={`Delete ${doc.documentType}`}
                            className="h-8 rounded-lg text-rose-600 hover:bg-rose-50"
                          >
                            <FiTrash2 className="h-3.5 w-3.5" />
                          </Button>
                        )}
                      </div>
                    </div>

                    {doc.reviewNotes && (
                      <div
                        className={`rounded-xl p-2.5 text-xs ${
                          doc.status === "REJECTED"
                            ? "border border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-500/20 dark:bg-rose-950/30 dark:text-rose-300"
                            : "border border-slate-200 bg-white text-slate-600 dark:border-white/10 dark:bg-neutral-900 dark:text-neutral-300"
                        }`}
                      >
                        <strong>Reviewer Notes:</strong> {doc.reviewNotes}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Secure Document Preview Modal (Authenticated Blob URL, never public CDN link) */}
        {previewDoc && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
          >
            <div className="relative flex h-[82vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-neutral-900">
              <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-white/10">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {previewDoc.doc.documentLabel} &mdash; {previewDoc.doc.originalFilename}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Served via backend-authorized stream &middot; Private Cloud Storage
                  </p>
                </div>
                <button
                  onClick={closePreview}
                  className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  aria-label="Close document preview"
                >
                  <FiX className="h-5 w-5" />
                </button>
              </div>
              <div className="flex-1 overflow-auto bg-slate-100 p-4 dark:bg-neutral-950 flex items-center justify-center">
                {previewDoc.mimeType.includes("pdf") ? (
                  <iframe
                    src={previewDoc.objectUrl}
                    title={previewDoc.doc.originalFilename || "KYC PDF Preview"}
                    className="h-full w-full rounded-xl bg-white"
                  />
                ) : (
                  <img
                    src={previewDoc.objectUrl}
                    alt={previewDoc.doc.originalFilename || "KYC Preview"}
                    className="max-h-full max-w-full rounded-xl object-contain shadow"
                  />
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </ProviderLayout>
  );
}
