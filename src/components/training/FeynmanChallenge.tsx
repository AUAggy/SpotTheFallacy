import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { EnhancedQuestion } from "@/data/types";
import { getFallacyByName } from "@/data/enhancedData";

interface FeynmanChallengeProps {
  question: EnhancedQuestion;
  onDone: () => void;
}

/**
 * Reflective interstitial: explain the fallacy in your own words.
 * There is deliberately no scoring. Writing the explanation is the exercise.
 */
export function FeynmanChallenge({ question, onDone }: FeynmanChallengeProps) {
  const [explanation, setExplanation] = useState("");
  const [compared, setCompared] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const fallacy = getFallacyByName(question.fallacy_name);

  useEffect(() => headingRef.current?.focus(), []);

  if (!fallacy) return null;

  return (
    <section className="card w-full space-y-6 sm:p-8">
      <header>
        <h2 ref={headingRef} tabIndex={-1} className="scroll-mt-20 text-2xl font-bold outline-none">
          Three in a row. Now explain it.
        </h2>
        <p className="mt-1 text-muted-foreground">
          Richard Feynman's test: if you can say it simply, you understand it.
        </p>
      </header>

      <p data-testid="scenario" className="text-pretty border-l-2 pl-4 font-serif text-lg leading-relaxed">
        {question.question}
      </p>

      <div>
        <label htmlFor="explanation" className="mb-2 block font-medium">
          In your own words, why is this {fallacy.name}?
        </label>
        <textarea
          id="explanation"
          value={explanation}
          onChange={e => setExplanation(e.target.value)}
          readOnly={compared}
          rows={4}
          className="w-full rounded border bg-background p-3"
        />
        <p className="mt-1 text-sm text-muted-foreground">Just for you: nothing you type here is scored or saved.</p>
      </div>

      <div role="status">
        {compared && (
          <div className="rounded border bg-accent p-4">
            <h3 className="label">Compare yours with ours</h3>
            <p>{fallacy.description}</p>
          </div>
        )}
      </div>

      <div className="flex gap-3">
        {compared ? (
          <Button onClick={onDone} className="flex-1">Continue</Button>
        ) : (
          <>
            <Button onClick={() => setCompared(true)} disabled={!explanation.trim()} className="flex-1">
              Compare
            </Button>
            <Button variant="ghost" onClick={onDone}>Skip</Button>
          </>
        )}
      </div>
    </section>
  );
}
