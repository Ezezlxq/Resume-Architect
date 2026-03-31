"use client";

import { useState, useEffect, useRef } from "react";
import { ResumeData } from "@/lib/mockData";
import { BulletPoint } from "@/components/BulletPoint";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { apiUrl } from "@/lib/api";

interface ResumeCanvasProps {
  data: ResumeData | null;
  loading?: boolean;
  selectedTemplate?: string;
  onContentChange?: (data: ResumeData) => void;
}

export function ResumeCanvas({
  data,
  loading,
  selectedTemplate = "consulting",
  onContentChange,
}: ResumeCanvasProps) {
  const [resumeData, setResumeData] = useState<ResumeData | null>(data);
  const [optimizingId, setOptimizingId] = useState<string | null>(null);
  const initialized = useRef(false);

  // Sync when parent loads data for the first time (useState only captures initial value)
  useEffect(() => {
    if (data !== null && !initialized.current) {
      setResumeData(data);
      initialized.current = true;
    }
  }, [data]);

  if (loading) {
    return <ResumeSkeletonLoader />;
  }

  if (!resumeData) {
    return <EmptyCanvas />;
  }

  const handleBulletUpdate = (expId: string, bulletId: string, newText: string) => {
    const updated = {
      ...resumeData,
      experiences: resumeData.experiences.map((exp) =>
        exp.id === expId
          ? {
              ...exp,
              bullets: exp.bullets.map((b) =>
                b.id === bulletId ? { ...b, text: newText, accepted: true } : b
              ),
            }
          : exp
      ),
    };
    setResumeData(updated);
    onContentChange?.(updated);
  };

  const handleBulletDelete = (expId: string, bulletId: string) => {
    const updated = {
      ...resumeData,
      experiences: resumeData.experiences.map((exp) =>
        exp.id === expId
          ? { ...exp, bullets: exp.bullets.filter((b) => b.id !== bulletId) }
          : exp
      ),
    };
    setResumeData(updated);
    onContentChange?.(updated);
  };

  const handleOptimize = async (expId: string, bulletId: string) => {
    setOptimizingId(bulletId);
    try {
      // Call backend AI endpoint
      const bullet = resumeData.experiences
        .find((e) => e.id === expId)
        ?.bullets.find((b) => b.id === bulletId);
      if (!bullet) return;

      const res = await fetch(apiUrl("/api/ai/optimize-bullet"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: bullet.text }),
      });

      if (res.ok) {
        const { suggestion } = await res.json();
        const updated = {
          ...resumeData,
          experiences: resumeData.experiences.map((exp) =>
            exp.id === expId
              ? {
                  ...exp,
                  bullets: exp.bullets.map((b) =>
                    b.id === bulletId ? { ...b, aiSuggestion: suggestion } : b
                  ),
                }
              : exp
          ),
        };
        setResumeData(updated);
      }
    } finally {
      setOptimizingId(null);
    }
  };

  return (
    <div
      className={cn(
        "w-full bg-white shadow-[0_4px_40px_rgba(0,0,0,0.12)]",
        // A4 ratio: 210mm × 297mm ≈ 1:1.414
        "mx-auto",
        selectedTemplate === "consulting" && "font-serif",
        selectedTemplate === "tech" && "font-mono",
        selectedTemplate === "minimalist" && "font-sans"
      )}
      style={{ maxWidth: "794px", minHeight: "1123px" }}
    >
      <div className="px-14 py-12">
        {/* Header */}
        <div className="border-b-2 border-zinc-900 pb-3 mb-5">
          <h1 className="text-2xl font-bold text-zinc-900 tracking-tight">
            {resumeData.name}
          </h1>
          <div className="flex flex-wrap gap-x-4 gap-y-0.5 mt-1.5 text-[11px] text-zinc-500">
            <span>{resumeData.email}</span>
            <span>{resumeData.phone}</span>
            {resumeData.linkedin && <span>{resumeData.linkedin}</span>}
            <span>{resumeData.location}</span>
          </div>
        </div>

        {/* Education */}
        <Section title="Education">
          {resumeData.education.map((edu) => (
            <div key={edu.id} className="mb-2">
              <div className="flex items-baseline justify-between">
                <span className="text-[13px] font-bold text-zinc-900">
                  {edu.school}
                </span>
                <span className="text-[11px] text-zinc-500">{edu.period}</span>
              </div>
              <div className="flex items-baseline justify-between">
                <span className="text-[12px] text-zinc-700">
                  {edu.degree} · {edu.major}
                </span>
                {edu.gpa && (
                  <span className="text-[11px] text-zinc-500">GPA: {edu.gpa}</span>
                )}
              </div>
              {edu.awards && edu.awards.length > 0 && (
                <ul className="mt-0.5 pl-3">
                  {edu.awards.map((award, i) => (
                    <li key={i} className="text-[11px] text-zinc-600 list-disc">
                      {award}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </Section>

        {/* Experience */}
        <Section title="Experience">
          {resumeData.experiences.map((exp) => (
            <div key={exp.id} className="mb-4">
              <div className="flex items-baseline justify-between">
                <span className="text-[13px] font-bold text-zinc-900">
                  {exp.company}
                </span>
                <span className="text-[11px] text-zinc-500">{exp.period}</span>
              </div>
              <div className="flex items-baseline justify-between mb-1">
                <span className="text-[12px] italic text-zinc-600">
                  {exp.title}
                </span>
                <span className="text-[11px] text-zinc-500">{exp.location}</span>
              </div>
              <div className="space-y-0.5">
                {exp.bullets.map((bullet) => (
                  <BulletPoint
                    key={bullet.id}
                    id={bullet.id}
                    text={bullet.text}
                    aiSuggestion={bullet.aiSuggestion}
                    onDelete={(bId) => handleBulletDelete(exp.id, bId)}
                    onUpdate={(bId, newText) =>
                      handleBulletUpdate(exp.id, bId, newText)
                    }
                    onSwap={(bId) => console.log("swap", bId)}
                    onOptimize={(bId) => handleOptimize(exp.id, bId)}
                    isOptimizing={optimizingId === bullet.id}
                  />
                ))}
              </div>
            </div>
          ))}
        </Section>

        {/* Skills */}
        <Section title="Skills & Certifications">
          <div className="space-y-1">
            {resumeData.skills.map((skillGroup) => (
              <div key={skillGroup.category} className="flex gap-2 text-[12px]">
                <span className="font-semibold text-zinc-800 min-w-[100px]">
                  {skillGroup.category}:
                </span>
                <span className="text-zinc-700">
                  {skillGroup.items.join(" · ")}
                </span>
              </div>
            ))}
          </div>
        </Section>
      </div>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-5">
      <h2 className="text-[11px] font-bold text-zinc-900 uppercase tracking-[0.12em] mb-2 pb-0.5 border-b border-zinc-300">
        {title}
      </h2>
      {children}
    </div>
  );
}

function EmptyCanvas() {
  return (
    <div
      className="canvas-grid mx-auto bg-white shadow-[0_4px_40px_rgba(0,0,0,0.08)] flex items-center justify-center"
      style={{ maxWidth: "794px", minHeight: "1123px" }}
    >
      <div className="text-center">
        <p className="text-zinc-300 text-sm">Upload your files to generate a resume</p>
      </div>
    </div>
  );
}

function ResumeSkeletonLoader() {
  return (
    <div
      className="mx-auto bg-white shadow-[0_4px_40px_rgba(0,0,0,0.12)] px-14 py-12"
      style={{ maxWidth: "794px", minHeight: "1123px" }}
    >
      {/* Header skeleton */}
      <div className="border-b-2 border-zinc-200 pb-3 mb-5">
        <Skeleton className="h-7 w-48 mb-2" />
        <Skeleton className="h-3 w-96" />
      </div>

      {/* Section skeletons */}
      {[1, 2, 3].map((s) => (
        <div key={s} className="mb-6">
          <Skeleton className="h-3 w-24 mb-3" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-4/6" />
          </div>
        </div>
      ))}
    </div>
  );
}
