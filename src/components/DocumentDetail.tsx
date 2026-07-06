import React, { useState, useEffect } from "react";
import {
  ArrowLeft,
  Calendar,
  FileText,
  Paperclip,
  Trash2,
  Download,
  UploadCloud,
  QrCode,
  Copy,
  Check,
  Clock,
  User,
  ExternalLink,
  ShieldAlert
} from "lucide-react";
import { getTranslation, getStatusLabel, getStatusColor } from "../translations";
import { Document, DocumentFile, TimelineEntry } from "../types";

interface DocumentDetailProps {
  documentId: number;
  onBack: () => void;
  lang: "ar" | "en";
}

export default function DocumentDetail({ documentId, onBack, lang }: DocumentDetailProps) {
  const isRTL = lang === "ar";

  const [doc, setDoc] = useState<Document | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // File upload state
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [copied, setCopied] = useState(false);

  const fetchDocumentDetails = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/documents/${documentId}`);
      const data = await res.json();
      if (data.success) {
        setDoc(data.document);
      } else {
        setError(data.message || "Failed to load document details");
      }
    } catch (err) {
      setError("Server communication error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocumentDetails();
  }, [documentId]);

  // Handle link copy
  const directUrl = `${window.location.origin}/?docId=${documentId}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(directUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Drag and Drop File Upload
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const uploadFiles = async (filesList: FileList) => {
    if (filesList.length === 0) return;
    setUploading(true);
    const formData = new FormData();
    for (let i = 0; i < filesList.length; i++) {
      formData.append("files", filesList[i]);
    }

    try {
      const res = await fetch(`/api/documents/${documentId}/upload`, {
        method: "POST",
        body: formData
      });
      const data = await res.json();
      if (data.success) {
        fetchDocumentDetails();
      } else {
        alert(data.message || "Upload failed");
      }
    } catch (err) {
      alert("Error uploading files");
    } finally {
      setUploading(false);
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      uploadFiles(e.dataTransfer.files);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      uploadFiles(e.target.files);
    }
  };

  // Delete file attachment
  const handleDeleteFile = async (fileId: number) => {
    if (!confirm(lang === "ar" ? "هل ترغب في حذف هذا الملف المرفق نهائياً؟" : "Are you sure you want to delete this attached file?")) return;
    try {
      const res = await fetch(`/api/files/${fileId}`, {
        method: "DELETE"
      });
      const data = await res.json();
      if (data.success) {
        fetchDocumentDetails();
      } else {
        alert(data.message || "Failed to delete file");
      }
    } catch (err) {
      alert("Error deleting file");
    }
  };

  // Helper to format file size
  const formatBytes = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-3 text-slate-400">
        <svg className="animate-spin h-6 w-6 text-blue-500" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
        <span className="text-xs font-medium">{getTranslation(lang, "loading")}</span>
      </div>
    );
  }

  if (error || !doc) {
    return (
      <div className="text-center py-16 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-4">
        <ShieldAlert className="w-12 h-12 text-rose-500 mx-auto" />
        <p className="text-slate-900 dark:text-white text-base font-bold">
          {error || (lang === "ar" ? "المستند غير موجود" : "Document not found")}
        </p>
        <button
          onClick={onBack}
          className="bg-slate-900 hover:bg-slate-800 text-white text-xs px-4 py-2 rounded-xl font-semibold cursor-pointer"
        >
          {lang === "ar" ? "الرجوع للمستندات" : "Back to Manager"}
        </button>
      </div>
    );
  }

  // Google QR Code API payload
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(directUrl)}`;

  return (
    <div className="space-y-6">
      {/* Detail Header & Return button */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200 dark:border-slate-800/80 pb-5">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-850 dark:hover:text-slate-200 cursor-pointer transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{lang === "ar" ? "الرجوع للمستندات" : "Back to Documents List"}</span>
        </button>

        <div className="flex gap-2.5 w-full sm:w-auto">
          <button
            onClick={handleCopyLink}
            className={`flex-1 sm:flex-none justify-center px-4 py-2 border rounded-xl text-xs font-semibold cursor-pointer flex items-center gap-2 transition-all ${
              copied
                ? "bg-emerald-50 border-emerald-200 text-emerald-600 dark:bg-emerald-950/20 dark:border-emerald-900 dark:text-emerald-400"
                : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
            }`}
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? getTranslation(lang, "link_copied") : getTranslation(lang, "copy_link")}</span>
          </button>
        </div>
      </div>

      {/* Main Grid View */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Document Fields Details Column */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm space-y-6">
            {/* Main title */}
            <div className="flex justify-between items-start gap-4">
              <div className="space-y-1">
                <div className="text-[10px] bg-slate-50 dark:bg-slate-950 text-slate-500 border border-slate-100 dark:border-slate-800/60 px-2.5 py-1 rounded-md font-bold uppercase w-fit tracking-wide">
                  {doc.document_type || "Document"}
                </div>
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  {doc.tracking_number}
                </h3>
              </div>
              <span className={`px-3 py-1.5 text-xs font-bold rounded-lg border ${getStatusColor(doc.status)}`}>
                {getStatusLabel(lang, doc.status)}
              </span>
            </div>

            {/* Fields Details Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs border-t border-b border-slate-100 dark:border-slate-800/60 py-6">
              <div className="space-y-4">
                <div className="flex flex-col">
                  <span className="text-slate-400 dark:text-slate-500 font-semibold uppercase">{getTranslation(lang, "document_number")}</span>
                  <span className="text-slate-850 dark:text-slate-200 font-bold mt-1 text-sm">{doc.document_number || "-"}</span>
                </div>

                <div className="flex flex-col">
                  <span className="text-slate-400 dark:text-slate-500 font-semibold uppercase">{getTranslation(lang, "invoice_number")}</span>
                  <span className="text-amber-600 dark:text-amber-400 font-extrabold mt-1 text-sm font-mono">{doc.invoice_number || "-"}</span>
                </div>

                <div className="flex flex-col">
                  <span className="text-slate-400 dark:text-slate-500 font-semibold uppercase">{getTranslation(lang, "company_name")}</span>
                  <span className="text-slate-850 dark:text-slate-200 font-semibold mt-1">{doc.company_name || "-"}</span>
                </div>

                <div className="flex flex-col">
                  <span className="text-slate-400 dark:text-slate-500 font-semibold uppercase">{getTranslation(lang, "contractor_name")}</span>
                  <span className="text-slate-850 dark:text-slate-200 font-semibold mt-1">{doc.contractor_name || "-"}</span>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex flex-col">
                  <span className="text-slate-400 dark:text-slate-500 font-semibold uppercase">{getTranslation(lang, "department")}</span>
                  <span className="text-slate-850 dark:text-slate-200 font-semibold mt-1">{doc.department || "-"}</span>
                </div>

                <div className="flex flex-col">
                  <span className="text-slate-400 dark:text-slate-500 font-semibold uppercase">{getTranslation(lang, "employee_name")}</span>
                  <span className="text-slate-850 dark:text-slate-200 font-semibold mt-1">{doc.employee_name || "-"}</span>
                </div>

                <div className="flex flex-col">
                  <span className="text-slate-400 dark:text-slate-500 font-semibold uppercase">{getTranslation(lang, "date_received")}</span>
                  <span className="text-slate-850 dark:text-slate-200 font-mono font-medium mt-1">{doc.date_received || "-"}</span>
                </div>

                <div className="flex flex-col">
                  <span className="text-slate-400 dark:text-slate-500 font-semibold uppercase">{getTranslation(lang, "date_sent")}</span>
                  <span className="text-slate-850 dark:text-slate-200 font-mono font-medium mt-1">{doc.date_sent || "-"}</span>
                </div>
              </div>
            </div>

            {/* Description Card */}
            <div className="space-y-2 text-xs">
              <span className="text-slate-400 dark:text-slate-500 font-semibold uppercase block">{getTranslation(lang, "description")}</span>
              <p className="bg-slate-50 dark:bg-slate-950 p-4 rounded-xl text-slate-700 dark:text-slate-300 font-semibold whitespace-pre-wrap leading-relaxed border border-slate-100 dark:border-slate-850">
                {doc.description || (lang === "ar" ? "لا يوجد وصف مدخل لهذا المستند" : "No description entered for this item")}
              </p>
            </div>

            {/* Notes Card */}
            {doc.notes && (
              <div className="space-y-2 text-xs">
                <span className="text-slate-400 dark:text-slate-500 font-semibold uppercase block">{getTranslation(lang, "notes")}</span>
                <p className="bg-amber-50/40 dark:bg-amber-950/10 border border-amber-100/50 dark:border-amber-900/30 p-4 rounded-xl text-slate-700 dark:text-slate-300 font-medium whitespace-pre-wrap leading-relaxed">
                  {doc.notes}
                </p>
              </div>
            )}
          </div>

          {/* Files & Attached files upload block */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm space-y-6">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Paperclip className="w-4 h-4 text-slate-400" />
              <span>{getTranslation(lang, "attachments")}</span>
            </h4>

            {/* Drag & Drop zone */}
            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-2xl p-6 text-center text-xs transition-colors relative cursor-pointer ${
                dragActive
                  ? "border-blue-500 bg-blue-50/30 dark:bg-blue-950/20"
                  : "border-slate-200 dark:border-slate-850 hover:border-slate-300 hover:bg-slate-50/50 dark:hover:bg-slate-850/30"
              }`}
            >
              <input
                type="file"
                multiple
                onChange={handleFileSelect}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                disabled={uploading}
              />
              <UploadCloud className="w-10 h-10 text-slate-400 mx-auto mb-3 stroke-[1.5]" />
              {uploading ? (
                <div className="flex justify-center items-center gap-2 text-slate-500">
                  <svg className="animate-spin h-4 w-4 text-blue-500" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  <span>{lang === "ar" ? "جاري رفع الملفات..." : "Uploading files..."}</span>
                </div>
              ) : (
                <>
                  <p className="font-bold text-slate-800 dark:text-slate-300">
                    {getTranslation(lang, "drag_drop_file")}
                  </p>
                  <p className="text-slate-400 mt-1">
                    {getTranslation(lang, "upload_rules")}
                  </p>
                </>
              )}
            </div>

            {/* Attachments list */}
            <div className="space-y-3">
              {doc.files && doc.files.length > 0 ? (
                doc.files.map((file) => (
                  <div
                    key={file.id}
                    className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-850 hover:shadow-xs transition-shadow text-xs"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-400 shrink-0">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-800 dark:text-slate-200 truncate pr-2">
                          {file.original_name}
                        </p>
                        <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                          {formatBytes(file.file_size)} • {new Date(file.uploaded_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-1 shrink-0">
                      <a
                        href={`/uploads/${file.filename}`}
                        download={file.original_name}
                        target="_blank"
                        rel="noreferrer"
                        className="p-1.5 bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-slate-100 rounded-lg cursor-pointer"
                        title={getTranslation(lang, "download_btn")}
                      >
                        <Download className="w-4 h-4" />
                      </a>
                      <button
                        onClick={() => handleDeleteFile(file.id)}
                        className="p-1.5 bg-white hover:bg-rose-50 dark:bg-slate-900 dark:hover:bg-rose-950/20 border border-slate-200 dark:border-slate-800 text-rose-500 hover:text-rose-700 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center text-slate-400 py-4 italic">
                  {getTranslation(lang, "no_attachments")}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Audit trail Timeline & QR side column */}
        <div className="space-y-6">
          {/* QR Code tracking card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm flex flex-col items-center text-center">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-1.5 self-start">
              <QrCode className="w-4 h-4 text-slate-400" />
              <span>{getTranslation(lang, "qr_title")}</span>
            </h4>
            <p className="text-slate-400 text-[11px] leading-relaxed self-start text-right mb-4">
              {getTranslation(lang, "qr_desc")}
            </p>

            <div className="p-3 bg-white border border-slate-100 rounded-xl shadow-sm my-2">
              <img
                src={qrCodeUrl}
                alt="Direct QR Tracking link"
                className="w-40 h-40 object-contain rounded-md"
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="mt-4 flex items-center gap-1.5 text-[10px] text-slate-400 dark:text-slate-500 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 px-3 py-1.5 rounded-lg w-full font-mono select-all">
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{directUrl}</span>
            </div>
          </div>

          {/* Timeline and history logs */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm flex flex-col">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-6">
              <Clock className="w-4 h-4 text-slate-400" />
              <span>{getTranslation(lang, "timeline")}</span>
            </h4>

            <div className="relative border-r border-slate-100 dark:border-slate-850 pr-4 space-y-6 text-xs flex-1">
              {doc.timeline && doc.timeline.length > 0 ? (
                doc.timeline.map((entry) => (
                  <div key={entry.id} className="relative">
                    {/* Circle icon on line */}
                    <span className="absolute -right-6.5 top-0 w-5 h-5 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-full flex items-center justify-center text-slate-500">
                      <User className="w-3 h-3" />
                    </span>

                    <div className="space-y-1">
                      <div className="flex justify-between items-center gap-2">
                        <span className="font-bold text-slate-850 dark:text-slate-200">
                          {entry.username || "System"}
                        </span>
                        <span className="text-[9px] text-slate-400 font-mono">
                          {new Date(entry.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-slate-500 dark:text-slate-400 leading-relaxed font-semibold">
                        {entry.details}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center text-slate-400 italic">
                  {lang === "ar" ? "لا توجد حركات مسجلة للمستند" : "No history recorded"}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
