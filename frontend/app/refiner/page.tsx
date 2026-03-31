"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ResumeCanvas } from "@/components/ResumeCanvas";
import { PageSafetyCheck } from "@/components/PageSafetyCheck";
import { Button } from "@/components/ui/button";
import { mockResumeData, ResumeData } from "@/lib/mockData";
import { ArrowRight, Sparkles, RotateCcw } from "lucide-react";

export default function RefinerPage() {
  const router = useRouter();
  const canvasRef = useRef<HTMLDivElement>(null);
  const [resumeData, setResumeData] = useState<ResumeData | null>(null);
  const [template, setTemplate] = useState("consulting");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load data from sessionStorage (set by launchpad)
    const useMock = sessionStorage.getItem("use_mock");
    const storedData = sessionStorage.getItem("resume_data");
    const storedTemplate = sessionStorage.getItem("template");

    if (storedTemplate) setTemplate(storedTemplate);

    if (useMock === "true" || !storedData) {
      // Use mock data when backend is unavailable or no real data yet
      setResumeData(mockResumeData);
      setLoading(false);
    } else {
      try {
        setResumeData(JSON.parse(storedData));
      } catch {
        setResumeData(mockResumeData);
      } finally {
        setLoading(false);
      }
    }
  }, []);

  const handleExport = () => {
    if (resumeData) {
      sessionStorage.setItem("final_resume", JSON.stringify(resumeData));
      sessionStorage.setItem("template", template);
    }
    router.push("/export");
  };

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col">
      {/* Top bar */}
      <header className="sticky top-0 z-10 bg-white border-b border-zinc-100 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles size={14} className="text-zinc-900" />
          <span className="text-sm font-semibold text-zinc-900">Resume Architect</span>
          <span className="text-zinc-300 mx-1">/</span>
          <span className="text-sm text-zinc-500">Refiner</span>
        </div>

        <div className="flex items-center gap-4">
          {/* Page safety check lives here */}
          <PageSafetyCheck canvasRef={canvasRef} />

          <div className="h-4 w-px bg-zinc-200" />

          <Button
            size="sm"
            variant="outline"
            className="h-8 text-xs gap-1.5"
            onClick={() => router.push("/")}
          >
            <RotateCcw size={11} />
            Start Over
          </Button>

          <Button
            size="sm"
            className="h-8 text-xs gap-1.5 bg-zinc-900 hover:bg-zinc-800"
            onClick={handleExport}
            disabled={!resumeData}
          >
            Finalize & Export
            <ArrowRight size={11} />
          </Button>
        </div>
      </header>

      {/* Hint bar */}
      {!loading && resumeData && (
        <div className="bg-zinc-900 text-white text-center py-2">
          <p className="text-[11px] text-zinc-400">
            Hover over any bullet point to reveal the{" "}
            <span className="text-white font-medium">✨ Optimize</span> toolbar
            · Accept AI suggestions or edit them inline
          </p>
        </div>
      )}

      {/* Canvas area */}
      <main className="flex-1 py-10 px-4">
        <div ref={canvasRef}>
          <ResumeCanvas
            data={resumeData}
            loading={loading}
            selectedTemplate={template}
            onContentChange={setResumeData}
          />
        </div>
      </main>
    </div>
  );
}
