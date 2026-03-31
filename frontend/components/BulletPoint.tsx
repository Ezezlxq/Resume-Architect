"use client";

import { useState } from "react";
import { Sparkles, RefreshCw, Trash2 } from "lucide-react";
import { DiffViewer } from "@/components/DiffViewer";
import { cn } from "@/lib/utils";

interface BulletPointProps {
  id: string;
  text: string;
  aiSuggestion?: string;
  onDelete: (id: string) => void;
  onUpdate: (id: string, newText: string) => void;
  onSwap: (id: string) => void;
  onOptimize: (id: string) => void;
  isOptimizing?: boolean;
}

export function BulletPoint({
  id,
  text,
  aiSuggestion,
  onDelete,
  onUpdate,
  onSwap,
  onOptimize,
  isOptimizing,
}: BulletPointProps) {
  const [showDiff, setShowDiff] = useState(false);
  const [currentText, setCurrentText] = useState(text);
  const [accepted, setAccepted] = useState(false);

  const handleOptimizeClick = () => {
    if (aiSuggestion) {
      setShowDiff(true);
    } else {
      onOptimize(id);
    }
  };

  const handleAccept = (newText: string) => {
    setCurrentText(newText);
    onUpdate(id, newText);
    setAccepted(true);
    setShowDiff(false);
  };

  return (
    <div className="bullet-row group relative">
      <div className="flex items-start gap-2 py-0.5">
        {/* Bullet dot */}
        <span className="mt-[5px] flex-shrink-0 w-1 h-1 rounded-full bg-zinc-800" />

        {/* Text */}
        <p
          className={cn(
            "flex-1 text-[12px] leading-relaxed text-zinc-800",
            accepted && "text-zinc-900"
          )}
        >
          {currentText}
          {accepted && (
            <span className="ml-1.5 text-[10px] text-emerald-600 font-medium">
              ✓ Updated
            </span>
          )}
        </p>

        {/* Inline hover toolbar */}
        <div className="inline-toolbar flex items-center gap-0.5 ml-2 flex-shrink-0">
          <ToolbarButton
            onClick={handleOptimizeClick}
            title="AI Optimize"
            loading={isOptimizing}
          >
            <Sparkles size={11} />
            <span className="text-[10px]">Optimize</span>
          </ToolbarButton>
          <ToolbarButton onClick={() => onSwap(id)} title="Swap with another bullet">
            <RefreshCw size={11} />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => onDelete(id)}
            title="Remove"
            danger
          >
            <Trash2 size={11} />
          </ToolbarButton>
        </div>
      </div>

      {/* AI Diff panel */}
      {showDiff && aiSuggestion && (
        <div className="pl-3">
          <DiffViewer
            original={currentText}
            suggested={aiSuggestion}
            onAccept={handleAccept}
            onDismiss={() => setShowDiff(false)}
          />
        </div>
      )}
    </div>
  );
}

function ToolbarButton({
  children,
  onClick,
  title,
  loading,
  danger,
}: {
  children: React.ReactNode;
  onClick: () => void;
  title: string;
  loading?: boolean;
  danger?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      disabled={loading}
      className={cn(
        "flex items-center gap-0.5 px-1.5 py-1 rounded text-[10px] font-medium transition-colors",
        danger
          ? "text-zinc-400 hover:text-red-500 hover:bg-red-50"
          : "text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100",
        loading && "opacity-50 cursor-wait"
      )}
    >
      {loading ? (
        <span className="w-2.5 h-2.5 border border-zinc-400 border-t-transparent rounded-full animate-spin" />
      ) : (
        children
      )}
    </button>
  );
}
