import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { LearningMode } from "@/data/types";
import { guideUrl } from "@/lib/slug";

interface SessionSummaryProps {
  stats: {
    correctFirstTry: number;
    correctAfterRetry: number;
    totalQuestions: number;
    accuracy: number;
    duration: number;
  };
  mode: LearningMode;
  onRestart: () => void;
  onHome: () => void;
  streak: number;
  masteredCount: number;
  totalFallacies: number;
  /** best score across challenge sessions, this one included */
  personalBest?: number;
  /** fallacy missed most often in this session */
  takeaway?: string | null;
}

function verdict(accuracy: number): string {
  if (accuracy >= 90) return "Very little gets past you.";
  if (accuracy >= 70) return "Sharp eye.";
  if (accuracy >= 50) return "Good start. Some got through.";
  return "Tough set. Now you know what to look for.";
}

function formatDuration(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export function SessionSummary({
  stats, mode, onRestart, onHome, streak, masteredCount, totalFallacies, personalBest, takeaway,
}: SessionSummaryProps) {
  const [shared, setShared] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const score = `${stats.correctFirstTry}/${stats.totalQuestions}`;
  const oneShot = mode === "daily" || mode === "challenge";
  const result = `I spotted ${score} fallacies${oneShot ? "" : " on the first try"}. Your turn: https://spotthefallacy.com`;

  useEffect(() => headingRef.current?.focus(), []);

  const share = async () => {
    try {
      await navigator.clipboard.writeText(result);
      setShared("Copied.");
    } catch {
      // Clipboard blocked: show the text so it can be copied by hand.
      setShared(result);
    }
  };

  const rows: [string, string][] = [
    ["Time", formatDuration(stats.duration)],
    ["Mastered so far", `${masteredCount} of ${totalFallacies}`],
    ["Streak", `${streak} ${streak === 1 ? "day" : "days"}`],
  ];
  if (stats.correctAfterRetry > 0) rows.unshift(["Right after a retry", String(stats.correctAfterRetry)]);
  if (mode === "challenge" && personalBest !== undefined) rows.push(["Personal best", String(personalBest)]);

  return (
    <section data-testid="summary" className="w-full space-y-3 sm:space-y-4">
      <header className="card border-t-4 border-t-primary sm:p-8">
        <p className="font-mono text-5xl font-bold text-primary">{score}</p>
        <p className="mt-1 text-muted-foreground">{oneShot ? "right" : "right on the first try"}</p>
        <h2 ref={headingRef} tabIndex={-1} className="mt-4 scroll-mt-20 text-2xl font-bold outline-none">
          {verdict(stats.accuracy)}
        </h2>
      </header>

      <dl className="card divide-y py-2 sm:py-3">
        {rows.map(([term, value]) => (
          <div key={term} className="flex justify-between gap-4 py-2">
            <dt className="text-muted-foreground">{term}</dt>
            <dd className="font-mono">{value}</dd>
          </div>
        ))}
      </dl>

      {takeaway && (
        <p className="card">
          Focus next: <a className="link font-medium" href={guideUrl(takeaway)}>{takeaway}</a>
        </p>
      )}
      {mode === "daily" && <p className="card text-muted-foreground">That was today's set. The next one arrives at midnight UTC.</p>}

      <div className="flex flex-col gap-3 pt-2 sm:flex-row">
        {mode !== "daily" && <Button onClick={onRestart} className="sm:flex-1">Go again</Button>}
        <Button variant="outline" onClick={share} className="sm:flex-1">Copy result</Button>
        <Button variant="outline" onClick={onHome} className="sm:flex-1">Done</Button>
      </div>
      <p role="status" className="break-words text-sm text-muted-foreground">{shared}</p>
    </section>
  );
}
