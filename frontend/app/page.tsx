"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { TripleDropzone, DropzoneKey } from "@/components/TripleDropzone";
import { TemplateGallery } from "@/components/TemplateGallery";
import { Button } from "@/components/ui/button";
import { Sparkles, ArrowRight, Loader2 } from "lucide-react";
import { apiUrl } from "@/lib/api";

export default function LaunchpadPage() {
  const router = useRouter();
  const [files, setFiles] = useState<Record<DropzoneKey, File | null>>({
    jd: null,
    longResume: null,
    shortResume: null,
  });
  const [selectedTemplate, setSelectedTemplate] = useState("consulting");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const allFilesReady =
    files.jd !== null &&
    files.longResume !== null &&
    files.shortResume !== null;

  const handleGenerate = async () => {
    if (!allFilesReady) return;
    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("jd", files.jd!);
      formData.append("long_resume", files.longResume!);
      formData.append("short_resume", files.shortResume!);
      formData.append("template", selectedTemplate);

      const res = await fetch(apiUrl("/api/upload"), {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.detail || `Server error: ${res.status}`);
      }

      const data = await res.json();
      // Store session ID and redirect to refiner
      sessionStorage.setItem("session_id", data.session_id);
      sessionStorage.setItem("resume_data", JSON.stringify(data.resume));
      sessionStorage.setItem("template", selectedTemplate);
      router.push("/refiner");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setError(`Upload failed: ${msg}`);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Top bar */}
      <header className="border-b border-zinc-100 px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles size={16} className="text-zinc-900" />
          <span className="text-sm font-semibold text-zinc-900 tracking-tight">
            Resume Architect
          </span>
        </div>
        <span className="text-[11px] text-zinc-400">AI-Powered · Consulting Grade</span>
      </header>

      {/* Main content */}
      <main className="flex-1 flex flex-col items-center justify-center px-8 py-16 gap-12">
        {/* Headline */}
        <div className="text-center max-w-lg">
          <h1 className="text-3xl font-bold text-zinc-900 tracking-tight leading-tight">
            Your AI Resume Co-Pilot
          </h1>
          <p className="mt-3 text-sm text-zinc-500 leading-relaxed">
            Upload your JD, full experience database, and style reference.
            <br />
            We'll assemble a precision-fit resume in seconds.
          </p>
        </div>

        {/* Step 1: Dropzones */}
        <div className="w-full max-w-3xl">
          <StepLabel number={1} label="Upload Your Files" />
          <TripleDropzone onFilesReady={setFiles} />
        </div>

        {/* Step 2: Template */}
        <div className="w-full max-w-3xl">
          <StepLabel number={2} label="Choose a Template" />
          <TemplateGallery
            selected={selectedTemplate}
            onSelect={setSelectedTemplate}
          />
        </div>

        {/* CTA */}
        <div className="flex flex-col items-center gap-3">
          {error && (
            <p className="text-sm text-red-500">{error}</p>
          )}
          <Button
            size="lg"
            onClick={handleGenerate}
            disabled={!allFilesReady || loading}
            className={
              allFilesReady
                ? "bg-zinc-900 hover:bg-zinc-800 text-white gap-2 px-8 h-12 text-sm"
                : "bg-zinc-200 text-zinc-400 cursor-not-allowed gap-2 px-8 h-12 text-sm"
            }
          >
            {loading ? (
              <>
                <Loader2 size={15} className="animate-spin" />
                Analyzing with AI…
              </>
            ) : (
              <>
                Generate Resume
                <ArrowRight size={15} />
              </>
            )}
          </Button>
          {!allFilesReady && (
            <p className="text-[11px] text-zinc-400">
              Upload all 3 files to continue
            </p>
          )}
        </div>
      </main>
    </div>
  );
}

function StepLabel({ number, label }: { number: number; label: string }) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <span className="w-5 h-5 rounded-full bg-zinc-900 text-white text-[10px] font-bold flex items-center justify-center">
        {number}
      </span>
      <span className="text-[12px] font-semibold text-zinc-700 uppercase tracking-wider">
        {label}
      </span>
    </div>
  );
}
