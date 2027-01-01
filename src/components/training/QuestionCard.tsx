import { useState, useEffect, useRef } from "react";
import { EnhancedQuestion, SubmitResult } from "@/data/types";
import { cn } from "@/lib/utils";

interface QuestionCardProps {
  question: EnhancedQuestion;
  onAnswer: (answer: string) => SubmitResult;
  timer?: number;
  /** In a session the card takes focus and listens for 1-4. On the home page it does neither. */
  inSession?: boolean;
}

export function QuestionCard({ question, onAnswer, timer, inSession = true }: QuestionCardProps) {
  const [wrongPicks, setWrongPicks] = useState<string[]>([]);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const lastWrong = wrongPicks[wrongPicks.length - 1];

  useEffect(() => {
    if (inSession) headingRef.current?.focus();
  }, [inSession]);

  const pick = (option: string) => {
    if (wrongPicks.includes(option)) return;
    const result = onAnswer(option);
    // Any other outcome moves the session on and unmounts this card.
    if (!result.duplicate && result.canRetry) setWrongPicks(prev => [...prev, option]);
  };

  // Re-registered per render on purpose, so the handler always sees the
  // current question and picks.
  useEffect(() => {
    if (!inSession) return;
    const handler = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      const option = question.options[["1", "2", "3", "4"].indexOf(e.key)];
      if (option) pick(option);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  });

  return (
    <section className="card w-full space-y-6 sm:p-8">
      <p data-testid="scenario" className="text-pretty font-serif text-xl leading-relaxed md:text-2xl md:leading-relaxed">
        {question.question}
      </p>

      <div className="flex items-baseline justify-between gap-4">
        <h2 ref={headingRef} tabIndex={-1} className="scroll-mt-20 font-semibold outline-none">
          Which fallacy is this?
        </h2>
        {timer !== undefined && (
          <span role="timer" className={cn("font-mono text-lg", timer <= 10 ? "font-bold text-destructive" : "text-muted-foreground")}>
            {timer}s
          </span>
        )}
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        {question.options.map((option, index) => {
          const wrong = wrongPicks.includes(option);
          return (
            <button
              key={option}
              type="button"
              data-option={option}
              data-wrong={wrong || undefined}
              aria-disabled={wrong || undefined}
              onClick={() => pick(option)}
              className={cn(
                "flex min-h-14 items-center gap-3 rounded border bg-background px-4 py-3 text-left transition-colors",
                wrong ? "border-destructive text-destructive line-through" : "hover:border-primary hover:bg-accent"
              )}
            >
              <span aria-hidden className="font-mono text-sm text-muted-foreground">{index + 1}</span>
              {option}
            </button>
          );
        })}
      </div>

      <div role="status" className="!mt-0">
        {lastWrong && (
          <div className="mt-6 rounded border border-destructive/40 bg-destructive/10 p-4">
            <p>
              <strong className="text-destructive">Not that one.</strong> {question.optionExplanations[lastWrong]}
            </p>
            <p className="mt-1">Have another go.</p>
          </div>
        )}
      </div>
    </section>
  );
}
