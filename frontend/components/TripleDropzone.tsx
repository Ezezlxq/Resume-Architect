"use client";

import { useState, useRef } from "react";
import { Upload, CheckCircle2, FileText } from "lucide-react";
import { cn } from "@/lib/utils";

export type DropzoneKey = "jd" | "longResume" | "shortResume";

interface DropzoneFile {
  name: string;
  size: number;
}

interface TripleDropzoneProps {
  onFilesReady: (files: Record<DropzoneKey, File | null>) => void;
}

const ZONES: { key: DropzoneKey; label: string; sublabel: string }[] = [
  {
    key: "jd",
    label: "Target JD",
    sublabel: "Job Description (.txt / .pdf / .md)",
  },
  {
    key: "longResume",
    label: "Long Resume",
    sublabel: "Full experience database (.pdf / .docx / .md)",
  },
  {
    key: "shortResume",
    label: "Short Resume",
    sublabel: "Style reference (.pdf / .docx)",
  },
];

export function TripleDropzone({ onFilesReady }: TripleDropzoneProps) {
  const [files, setFiles] = useState<Record<DropzoneKey, File | null>>({
    jd: null,
    longResume: null,
    shortResume: null,
  });
  const [dragging, setDragging] = useState<DropzoneKey | null>(null);

  const inputRefs = useRef<Record<DropzoneKey, HTMLInputElement | null>>({
    jd: null,
    longResume: null,
    shortResume: null,
  });

  const handleFile = (key: DropzoneKey, file: File) => {
    const updated = { ...files, [key]: file };
    setFiles(updated);
    onFilesReady(updated);
  };

  const handleDrop = (key: DropzoneKey, e: React.DragEvent) => {
    e.preventDefault();
    setDragging(null);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(key, file);
  };

  return (
    <div className="grid grid-cols-3 gap-4 w-full max-w-3xl mx-auto">
      {ZONES.map(({ key, label, sublabel }) => {
        const file = files[key];
        const isDragging = dragging === key;

        return (
          <div
            key={key}
            onClick={() => inputRefs.current[key]?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(key);
            }}
            onDragLeave={() => setDragging(null)}
            onDrop={(e) => handleDrop(key, e)}
            className={cn(
              "relative flex flex-col items-center justify-center gap-3",
              "border-2 border-dashed rounded-xl p-6 cursor-pointer",
              "transition-all duration-200 min-h-[160px]",
              file
                ? "border-emerald-400 bg-emerald-50"
                : isDragging
                ? "border-zinc-400 bg-zinc-50"
                : "border-zinc-300 bg-white hover:border-zinc-400 hover:bg-zinc-50"
            )}
          >
            <input
              ref={(el) => {
                inputRefs.current[key] = el;
              }}
              type="file"
              className="hidden"
              accept=".pdf,.docx,.doc,.txt,.md"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFile(key, f);
              }}
            />

            {file ? (
              <>
                <CheckCircle2 size={28} className="text-emerald-500" />
                <div className="text-center">
                  <p className="text-[13px] font-semibold text-emerald-700">
                    {label}
                  </p>
                  <p className="text-[11px] text-emerald-600 mt-0.5 flex items-center gap-1">
                    <FileText size={10} />
                    {file.name}
                  </p>
                  <p className="text-[10px] text-emerald-500 mt-0.5">
                    {(file.size / 1024).toFixed(0)} KB · click to replace
                  </p>
                </div>
              </>
            ) : (
              <>
                <Upload
                  size={24}
                  className={cn(
                    "transition-colors",
                    isDragging ? "text-zinc-600" : "text-zinc-400"
                  )}
                />
                <div className="text-center">
                  <p className="text-[13px] font-semibold text-zinc-700">
                    {label}
                  </p>
                  <p className="text-[11px] text-zinc-400 mt-0.5 leading-relaxed">
                    {sublabel}
                  </p>
                  <p className="text-[10px] text-zinc-300 mt-1.5">
                    {isDragging ? "Drop it!" : "Click or drag & drop"}
                  </p>
                </div>
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}
