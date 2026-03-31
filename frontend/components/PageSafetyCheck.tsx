"use client";

import { useEffect, useRef, useState } from "react";
import { Progress } from "@/components/ui/progress";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface PageSafetyCheckProps {
  canvasRef: React.RefObject<HTMLDivElement>;
}

export function PageSafetyCheck({ canvasRef }: PageSafetyCheckProps) {
  const [fillPercent, setFillPercent] = useState(0);
  const [overflowing, setOverflowing] = useState(false);

  useEffect(() => {
    const measure = () => {
      const el = canvasRef.current;
      if (!el) return;
      const contentHeight = el.scrollHeight;
      const a4Height = 1123; // px at 96dpi
      const pct = Math.min((contentHeight / a4Height) * 100, 120);
      setFillPercent(pct);
      setOverflowing(pct > 100);
    };

    measure();
    const observer = new MutationObserver(measure);
    if (canvasRef.current) {
      observer.observe(canvasRef.current, {
        subtree: true,
        childList: true,
        characterData: true,
      });
    }
    return () => observer.disconnect();
  }, [canvasRef]);

  const displayPct = Math.min(fillPercent, 100);

  return (
    <div className="flex items-center gap-2.5">
      <div className="flex items-center gap-1.5">
        {overflowing ? (
          <AlertCircle size={13} className="text-red-500" />
        ) : (
          <CheckCircle2 size={13} className="text-emerald-500" />
        )}
        <span
          className={cn(
            "text-[11px] font-semibold",
            overflowing ? "text-red-600" : "text-zinc-600"
          )}
        >
          1-Page Safety Check
        </span>
      </div>

      <div className="flex items-center gap-1.5 w-32">
        <Progress
          value={displayPct}
          className={cn(
            "h-1.5",
            overflowing && "[&>div]:bg-red-500"
          )}
        />
        <span
          className={cn(
            "text-[10px] tabular-nums",
            overflowing ? "text-red-500" : "text-zinc-400"
          )}
        >
          {Math.round(fillPercent)}%
        </span>
      </div>

      {overflowing && (
        <span className="text-[10px] text-red-500 font-medium">
          建议精简 {Math.round(fillPercent - 90)}%
        </span>
      )}
    </div>
  );
}
