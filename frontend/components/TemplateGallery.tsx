"use client";

import { TEMPLATES } from "@/lib/mockData";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

interface TemplateGalleryProps {
  selected: string;
  onSelect: (id: string) => void;
}

export function TemplateGallery({ selected, onSelect }: TemplateGalleryProps) {
  return (
    <div className="w-full max-w-3xl mx-auto">
      <p className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider mb-3">
        Choose Template
      </p>
      <div className="grid grid-cols-3 gap-4">
        {TEMPLATES.map((tpl) => (
          <button
            key={tpl.id}
            onClick={() => onSelect(tpl.id)}
            className={cn(
              "relative text-left rounded-lg border-2 p-4 transition-all duration-150",
              selected === tpl.id
                ? "border-zinc-900 bg-zinc-900 text-white"
                : "border-zinc-200 bg-white hover:border-zinc-400"
            )}
          >
            {selected === tpl.id && (
              <span className="absolute top-2.5 right-2.5">
                <Check size={13} />
              </span>
            )}

            {/* Template thumbnail mockup */}
            <TemplateThumbnail id={tpl.id} active={selected === tpl.id} />

            <div className="mt-3">
              <p
                className={cn(
                  "text-[13px] font-bold",
                  selected === tpl.id ? "text-white" : "text-zinc-900"
                )}
              >
                {tpl.name}
              </p>
              <p
                className={cn(
                  "text-[11px] mt-0.5",
                  selected === tpl.id ? "text-zinc-300" : "text-zinc-500"
                )}
              >
                {tpl.description}
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function TemplateThumbnail({ id, active }: { id: string; active: boolean }) {
  const lineColor = active ? "bg-zinc-600" : "bg-zinc-200";
  const accentColor = active ? "bg-zinc-500" : "bg-zinc-300";

  if (id === "consulting") {
    return (
      <div className="h-20 rounded border border-zinc-700/20 bg-white/10 p-2 space-y-1.5">
        <div className={cn("h-2 w-16 rounded-sm", accentColor)} />
        <div className={cn("h-px w-full", lineColor)} />
        <div className={cn("h-1.5 w-full rounded-sm", lineColor)} />
        <div className={cn("h-1.5 w-5/6 rounded-sm", lineColor)} />
        <div className={cn("h-px w-full", lineColor)} />
        <div className={cn("h-1.5 w-full rounded-sm", lineColor)} />
        <div className={cn("h-1.5 w-4/6 rounded-sm", lineColor)} />
      </div>
    );
  }

  if (id === "tech") {
    return (
      <div className="h-20 rounded border border-zinc-700/20 bg-white/10 p-2 flex gap-1.5">
        <div className="w-14 space-y-1.5">
          <div className={cn("h-2 w-full rounded-sm", accentColor)} />
          <div className={cn("h-1.5 w-full rounded-sm", lineColor)} />
          <div className={cn("h-1.5 w-full rounded-sm", lineColor)} />
          <div className={cn("h-px w-full", lineColor)} />
          <div className={cn("h-1.5 w-full rounded-sm", lineColor)} />
        </div>
        <div className="flex-1 space-y-1.5">
          <div className={cn("h-1.5 w-full rounded-sm", lineColor)} />
          <div className={cn("h-1.5 w-full rounded-sm", lineColor)} />
          <div className={cn("h-1.5 w-4/6 rounded-sm", lineColor)} />
          <div className={cn("h-1.5 w-full rounded-sm", lineColor)} />
        </div>
      </div>
    );
  }

  // Minimalist
  return (
    <div className="h-20 rounded border border-zinc-700/20 bg-white/10 p-3 space-y-2">
      <div className={cn("h-2.5 w-20 rounded-sm", accentColor)} />
      <div className="space-y-1">
        <div className={cn("h-1 w-full rounded-sm", lineColor)} />
        <div className={cn("h-1 w-3/4 rounded-sm", lineColor)} />
        <div className={cn("h-1 w-full rounded-sm", lineColor)} />
      </div>
    </div>
  );
}
