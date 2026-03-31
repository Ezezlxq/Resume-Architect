"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ResumeCanvas } from "@/components/ResumeCanvas";
import { PageSafetyCheck } from "@/components/PageSafetyCheck";
import { Button } from "@/components/ui/button";
import { mockResumeData, ResumeData } from "@/lib/mockData";
import { Download, ArrowLeft, Loader2, Sparkles } from "lucide-react";
import { apiUrl } from "@/lib/api";

export default function ExportPage() {
  const router = useRouter();
  const canvasRef = useRef<HTMLDivElement>(null);
  const [resumeData, setResumeData] = useState<ResumeData | null>(null);
  const [template, setTemplate] = useState("consulting");
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  useEffect(() => {
    const stored = sessionStorage.getItem("final_resume");
    const storedTemplate = sessionStorage.getItem("template");
    if (storedTemplate) setTemplate(storedTemplate);
    if (stored) {
      try {
        setResumeData(JSON.parse(stored));
      } catch {
        setResumeData(mockResumeData);
      }
    } else {
      setResumeData(mockResumeData);
    }
  }, []);

  const handleDownload = async () => {
    if (!resumeData) return;
    setDownloading(true);
    setDownloadError(null);

    try {
      const res = await fetch(apiUrl("/api/export/docx"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume: resumeData, template }),
      });

      if (!res.ok) throw new Error("Export failed");

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${resumeData.name.replace(/\s+/g, "_")}_Resume.docx`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      setDownloadError("Backend not available. Start the FastAPI server to export.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col">
      {/* Top bar */}
      <header className="sticky top-0 z-10 bg-white border-b border-zinc-100 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles size={14} className="text-zinc-900" />
          <span className="text-sm font-semibold text-zinc-900">Resume Architect</span>
          <span className="text-zinc-300 mx-1">/</span>
          <span className="text-sm text-zinc-500">Final Check</span>
        </div>

        <div className="flex items-center gap-4">
          <PageSafetyCheck canvasRef={canvasRef} />
          <div className="h-4 w-px bg-zinc-200" />
          <Button
            size="sm"
            variant="outline"
            className="h-8 text-xs gap-1.5"
            onClick={() => router.push("/refiner")}
          >
            <ArrowLeft size={11} />
            Back to Editor
          </Button>
        </div>
      </header>

      {/* Canvas */}
      <main className="flex-1 py-10 px-4 pb-32">
        <div ref={canvasRef}>
          <ResumeCanvas
            data={resumeData}
            loading={false}
            selectedTemplate={template}
          />
        </div>
      </main>

      {/* Floating Download button */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2">
        {downloadError && (
          <div className="bg-red-50 border border-red-200 text-red-600 text-[11px] rounded-lg px-3 py-2 max-w-xs text-center">
            {downloadError}
          </div>
        )}
        <button
          onClick={handleDownload}
          disabled={downloading || !resumeData}
          className="flex items-center gap-2.5 bg-zinc-900 hover:bg-zinc-800 disabled:opacity-50 text-white rounded-full px-8 py-3.5 text-sm font-semibold shadow-2xl shadow-zinc-900/30 transition-all duration-200 hover:shadow-zinc-900/40 hover:-translate-y-0.5"
        >
          {downloading ? (
            <>
              <Loader2 size={15} className="animate-spin" />
              Generating .docx…
            </>
          ) : (
            <>
              <Download size={15} />
              Download .docx
            </>
          )}
        </button>
        <p className="text-[10px] text-zinc-400">
          Ready to send to recruiters
        </p>
      </div>
    </div>
  );
}
