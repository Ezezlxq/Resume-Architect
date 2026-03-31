"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Check, Pencil, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface DiffViewerProps {
  original: string;
  suggested: string;
  onAccept: (text: string) => void;
  onDismiss: () => void;
}

/**
 * Renders a side-by-side diff view: original (gray) vs AI suggestion (highlighted).
 * Accepts or allows editing the suggestion.
 */
export function DiffViewer({
  original,
  suggested,
  onAccept,
  onDismiss,
}: DiffViewerProps) {
  const [editing, setEditing] = useState(false);
  const [editedText, setEditedText] = useState(suggested);

  return (
    <div className="diff-container mt-1 mb-2 rounded-lg border border-zinc-200 overflow-hidden shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-zinc-50 border-b border-zinc-200">
        <span className="text-[11px] font-medium text-zinc-400 uppercase tracking-wider">
          AI Suggestion
        </span>
        <button
          onClick={onDismiss}
          className="text-zinc-400 hover:text-zinc-600 transition-colors"
        >
          <X size={13} />
        </button>
      </div>

      {/* Diff body */}
      <div className="grid grid-cols-2 divide-x divide-zinc-200">
        {/* Original */}
        <div className="p-3 bg-white">
          <p className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
            Original
          </p>
          <p className="text-[12px] leading-relaxed text-zinc-400">{original}</p>
        </div>

        {/* Suggested */}
        <div className="p-3 bg-white">
          <p className="text-[10px] font-semibold text-emerald-600 uppercase tracking-wider mb-1.5">
            AI Suggested
          </p>
          {editing ? (
            <textarea
              className="w-full text-[12px] leading-relaxed text-zinc-900 border border-zinc-300 rounded p-1.5 resize-none focus:outline-none focus:ring-1 focus:ring-zinc-400"
              rows={4}
              value={editedText}
              onChange={(e) => setEditedText(e.target.value)}
              autoFocus
            />
          ) : (
            <p className="text-[12px] leading-relaxed text-zinc-900 font-medium">
              {highlightChanges(original, suggested)}
            </p>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 px-3 py-2 bg-zinc-50 border-t border-zinc-200">
        <Button
          size="sm"
          className="h-7 text-xs bg-emerald-600 hover:bg-emerald-700 text-white gap-1"
          onClick={() => onAccept(editing ? editedText : suggested)}
        >
          <Check size={12} />
          Accept
        </Button>
        {!editing && (
          <Button
            size="sm"
            variant="outline"
            className="h-7 text-xs gap-1"
            onClick={() => setEditing(true)}
          >
            <Pencil size={12} />
            Edit
          </Button>
        )}
        {editing && (
          <Button
            size="sm"
            variant="outline"
            className="h-7 text-xs gap-1"
            onClick={() => {
              setEditing(false);
              setEditedText(suggested);
            }}
          >
            Cancel
          </Button>
        )}
      </div>
    </div>
  );
}

/**
 * Simple word-level highlight: wraps new/changed words in a span.
 * Returns a React node array for rendering.
 */
function highlightChanges(original: string, suggested: string) {
  const origWords = new Set(original.toLowerCase().split(/\s+/));
  const suggWords = suggested.split(/\s+/);

  return (
    <>
      {suggWords.map((word, i) => {
        const clean = word.toLowerCase().replace(/[^a-z0-9]/g, "");
        const isNew = clean.length > 3 && !origWords.has(clean);
        return (
          <span
            key={i}
            className={cn(
              isNew
                ? "bg-emerald-100 text-emerald-800 rounded px-0.5"
                : "text-zinc-900"
            )}
          >
            {word}
            {i < suggWords.length - 1 ? " " : ""}
          </span>
        );
      })}
    </>
  );
}
