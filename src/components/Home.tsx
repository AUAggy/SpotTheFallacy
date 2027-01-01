import { useCallback, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FeedbackPanel } from "@/components/training/FeedbackPanel";
import { QuestionCard } from "@/components/training/QuestionCard";
import {
  enhancedFallacies, enhancedQuestions, getAllCategories, getAllContexts,
  getQuestionsByCategory, getQuestionsByContext,
} from "@/data/enhancedData";
import type { SubmitResult } from "@/data/types";
import type { SessionRequest } from "@/pages/Index";
import { useProgress } from "@/hooks/useProgress";

interface HomeProps {
  onStart: (request: SessionRequest) => void;
}

/** One real question, answered in place. It counts toward progress like any other. */
function OpeningQuestion({ onStart }: HomeProps) {
  const { progress, recordAnswer, updateStreak } = useProgress();
  const [question] = useState(() => enhancedQuestions[Math.floor(Math.random() * enhancedQuestions.length)]);
  const [picked, setPicked] = useState<string | null>(null);

  const handleAnswer = (answer: string): SubmitResult => {
    const isCorrect = answer === question.correct_answer;
    setPicked(answer);
    recordAnswer(question.fallacy_name, isCorrect, 1);
    updateStreak();
    return { isCorrect, attempts: 1, canRetry: false };
  };
  const keepGoing = useCallback(() => onStart({ mode: "training" }), [onStart]);

  if (picked === null) return <QuestionCard question={question} onAnswer={handleAnswer} inSession={false} />;
  return (
    <FeedbackPanel
      question={question}
      attempts={1}
      isCorrect={picked === question.correct_answer}
      selectedAnswer={picked}
      masteryUp={progress.lastMasteryUp}
      continueLabel="Keep going: 10 more"
      onContinue={keepGoing}
    />
  );
}

export function Home({ onStart }: HomeProps) {
  const { progress, getMasteredFallacies } = useProgress();
  const today = new Date().toISOString().slice(0, 10);
  const daily = progress.daily.history.find(h => h.date === today);
  const streak = progress.streak.current;

  const modes: { name: string; detail: string; request?: SessionRequest }[] = [
    { name: "Practice", detail: "10 questions, no clock. The ones you miss come back more often.", request: { mode: "training" } },
    { name: "Quick round", detail: "3 questions, about a minute.", request: { mode: "training", count: 3 } },
    daily
      ? { name: "Today's 5", detail: `Done: ${daily.score}/${daily.total}. The next set arrives at midnight UTC.` }
      : { name: "Today's 5", detail: "Same five for everyone. One attempt.", request: { mode: "daily" } },
    { name: "Challenge", detail: "10 you haven't mastered, 30 seconds each, no second tries.", request: { mode: "challenge" } },
  ];

  const topics: { title: string; items: { name: string; count: number; request: SessionRequest }[] }[] = [
    {
      title: "By type",
      items: getAllCategories().map(category => ({
        name: category, count: getQuestionsByCategory(category).length, request: { mode: "category", category },
      })),
    },
    {
      title: "By setting",
      items: getAllContexts().map(context => ({
        name: context, count: getQuestionsByContext(context).length, request: { mode: "context", context },
      })),
    },
  ];

  return (
    <div className="space-y-10 md:space-y-12">
      <header>
        <h1 className="text-3xl font-bold md:text-4xl">Train your eye for bad arguments</h1>
        <p className="mt-2 text-lg text-muted-foreground">
          {progress.totalQuestionsAnswered === 0
            ? "Something is wrong with the argument below. Can you name it?"
            : `${progress.totalQuestionsAnswered} answered, ${getMasteredFallacies().length} of ${enhancedFallacies.length} mastered${
                streak > 0 ? `, ${streak}-day streak` : ""
              }.`}
        </p>
      </header>

      <OpeningQuestion onStart={onStart} />

      <section aria-labelledby="modes">
        <h2 id="modes" className="section-title">Pick a session</h2>
        <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4">
          {modes.map(({ name, detail, request }) => (
            <li key={name}>
              <button
                type="button"
                disabled={!request}
                onClick={() => request && onStart(request)}
                className="card group flex h-full w-full flex-col gap-1 text-left transition-colors enabled:hover:border-primary enabled:hover:bg-accent disabled:bg-transparent disabled:shadow-none"
              >
                <span className="flex items-center justify-between font-mono text-lg font-semibold group-enabled:text-primary">
                  {name}
                  {request && <ArrowRight aria-hidden className="h-4 w-4" />}
                </span>
                <span className="text-muted-foreground">{detail}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="topics">
        <h2 id="topics" className="section-title">Or pick a topic</h2>
        <div className="space-y-3 sm:space-y-4">
          {topics.map(({ title, items }) => (
            <div key={title} className="card">
              <h3 className="label">{title}</h3>
              <ul className="flex flex-wrap gap-2">
                {items.map(({ name, count, request }) => (
                  <li key={name}>
                    <Button variant="outline" onClick={() => onStart(request)} className="px-3">
                      {name}
                      <span className="font-mono text-xs text-muted-foreground">
                        {count}<span className="sr-only"> questions</span>
                      </span>
                    </Button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <p className="card">
        Would you rather read first? <a className="link" href="/fallacies/">All {enhancedFallacies.length} fallacies, explained</a>
      </p>
    </div>
  );
}
