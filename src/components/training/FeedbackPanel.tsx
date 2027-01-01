import { useEffect, useRef } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PatternSteps } from "@/components/PatternSteps";
import { EnhancedQuestion } from "@/data/types";
import { getFallacyByName } from "@/data/enhancedData";
import { guideUrl } from "@/lib/slug";
import { cn } from "@/lib/utils";

interface FeedbackPanelProps {
  question: EnhancedQuestion;
  attempts: number;
  /** Whether the user's submitted answer was correct. */
  isCorrect: boolean;
  /** True when the question was missed because the timer ran out. */
  timedOut?: boolean;
  /** The answer the user picked (null when timed out). */
  selectedAnswer?: string | null;
  /** set when this answer pushed a fallacy across the mastery line */
  masteryUp?: string | null;
  continueLabel?: string;
  onContinue: () => void;
}

export function FeedbackPanel({
  question,
  attempts,
  isCorrect,
  timedOut = false,
  selectedAnswer,
  masteryUp,
  continueLabel = "Continue",
  onContinue,
}: FeedbackPanelProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Moving focus to the verdict is what announces it to a screen reader.
  useEffect(() => headingRef.current?.focus(), []);

  // Enter continues, unless it is already operating a control.
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key !== "Enter" || e.repeat) return;
      if ((e.target as Element | null)?.closest?.("button, a, summary")) return;
      onContinue();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onContinue]);

  const fallacy = getFallacyByName(question.fallacy_name);
  if (!fallacy) return null;

  const outcome = timedOut ? "timeout" : !isCorrect ? "wrong" : attempts === 1 ? "first-try" : "retry";
  const verdict = {
    "first-try": "Right, first try.",
    retry: `Right, in ${attempts} tries.`,
    wrong: "Not quite.",
    timeout: "Time's up.",
  }[outcome];

  return (
    <article data-outcome={outcome} className="w-full space-y-3 sm:space-y-4">
      <div className={cn("card space-y-5 border-t-4 sm:p-8", isCorrect ? "border-t-success" : "border-t-destructive")}>
        <header>
          <h2
            ref={headingRef}
            tabIndex={-1}
            className={cn("scroll-mt-20 text-2xl font-bold outline-none", isCorrect ? "text-success" : "text-destructive")}
          >
            {verdict}
          </h2>
          <p className="mt-1 text-lg">
            This is <strong>{fallacy.name}</strong>.
          </p>
          {masteryUp === fallacy.name && <p className="mt-1 text-primary">You have mastered this one.</p>}
        </header>

        <p data-testid="scenario" className="text-pretty border-l-2 pl-4 font-serif text-lg leading-relaxed">
          {question.question}
        </p>

        {outcome === "wrong" && selectedAnswer && (
          <section className="rounded border border-destructive/40 bg-destructive/10 p-4">
            <h3 className="mb-1 text-sm font-semibold text-destructive">You picked {selectedAnswer}</h3>
            <p>{question.optionExplanations[selectedAnswer]}</p>
          </section>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
        <section className="card">
          <h3 className="label">What it is</h3>
          <p>{fallacy.description}</p>
          {fallacy.zinger && <p className="mt-3 font-serif text-lg italic text-primary">{fallacy.zinger}</p>}
        </section>

        <section className="card">
          <h3 className="label">A sound version</h3>
          <p>{question.validVersion}</p>
        </section>
      </div>

      <details className="card">
        <summary className="cursor-pointer font-medium">The pattern, and more examples</summary>
        <div className="space-y-6 pt-4">
          <PatternSteps steps={fallacy.pattern} />
          <ul className="space-y-2 font-serif">
            {fallacy.examples.map(example => <li key={example}>{example}</li>)}
          </ul>
          <a className="link" href={guideUrl(fallacy.name)}>{fallacy.name} in the field guide</a>
        </div>
      </details>

      <Button onClick={onContinue} className="w-full">
        {continueLabel}
        <ArrowRight aria-hidden className="h-4 w-4" />
      </Button>
    </article>
  );
}
