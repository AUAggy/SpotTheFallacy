import { useState, useEffect, useCallback, useMemo } from "react";
import { ProgressBar } from "@/components/ProgressBar";
import { Button } from "@/components/ui/button";
import {
  LearningMode,
  FallacyCategory,
  ContextTag,
  isFeynmanDue
} from "@/data/types";
import { useLearningEngine } from "@/hooks/useLearningEngine";
import { useProgress } from "@/hooks/useProgress";
import { enhancedFallacies } from "@/data/enhancedData";
import { QuestionCard } from "@/components/training/QuestionCard";
import { FeedbackPanel } from "@/components/training/FeedbackPanel";
import { FeynmanChallenge } from "@/components/training/FeynmanChallenge";
import { SessionSummary } from "@/components/training/SessionSummary";
import { ArrowLeft } from "lucide-react";

interface TrainingSessionProps {
  mode: LearningMode;
  categoryFilter?: FallacyCategory;
  contextFilter?: ContextTag;
  /** short session (Quick Round) */
  questionCount?: number;
  /** restrict the pool to these fallacies ("practice your weakest") */
  fallacyFilter?: string[];
  onExit: () => void;
}

/**
 * Session phases: question -> (feedback | feynman) -> question -> ... -> summary.
 * The phase is the single source of truth for what is on screen; no boolean
 * combinations, so impossible states cannot be represented.
 */
type Phase = "question" | "feedback" | "feynman" | "summary";

const MODE_TITLES: Record<LearningMode, string> = {
  training: "Practice",
  category: "Practice by type",
  context: "Practice by setting",
  challenge: "Challenge",
  daily: "Today's 5",
};

interface AnswerInfo {
  isCorrect: boolean;
  attempts: number;
  selectedAnswer: string | null;
  timedOut: boolean;
}

export function TrainingSession({
  mode,
  categoryFilter,
  contextFilter,
  questionCount,
  fallacyFilter,
  onExit
}: TrainingSessionProps) {
  const {
    session,
    currentQuestion,
    startSession,
    submitAnswer,
    nextQuestion,
    endSession,
    isSessionComplete,
    sessionStats,
    getProgressInSession,
    updateTimer,
  } = useLearningEngine();

  const {
    progress,
    updateStreak,
    recordAnswer,
    recordSession,
    getMasteredFallacies,
    recordDailyResult,
  } = useProgress();

  const [phase, setPhase] = useState<Phase>("question");
  const [lastAnswer, setLastAnswer] = useState<AnswerInfo | null>(null);
  const [questionForFeynman, setQuestionForFeynman] = useState(currentQuestion);

  // One definition of "this session's options", shared by the init effect and
  // Restart, so a restart cannot silently change the pool, the length, or the
  // daily seed. The date is fixed when the session opens: reading it on every
  // render restarted the session when midnight UTC passed.
  const [today] = useState(() => new Date().toISOString().slice(0, 10));
  const sessionOptions = useMemo(() => ({
    count: questionCount,
    fallacies: fallacyFilter,
    seed: mode === "daily" ? today : undefined,
  }), [questionCount, fallacyFilter, mode, today]);

  // Initialize session
  useEffect(() => {
    startSession(mode, categoryFilter, contextFilter, sessionOptions);
    updateStreak();
  }, [mode, categoryFilter, contextFilter, sessionOptions, startSession, updateStreak]);

  const handleAnswer = useCallback((selectedAnswer: string, timedOut = false) => {
    const result = submitAnswer(selectedAnswer);

    // Another caller (typically the challenge timer) already recorded this
    // question. Ignore it instead of overwriting the real feedback.
    if (result.duplicate) return result;

    setLastAnswer({
      isCorrect: result.isCorrect,
      attempts: result.attempts,
      selectedAnswer,
      timedOut,
    });

    if (result.isCorrect || session?.oneShot) {
      if (currentQuestion) {
        recordAnswer(
          currentQuestion.fallacy_name,
          result.isCorrect,
          result.attempts
        );
      }

      // recordAnswer only queues the streak update, so the streak that
      // includes this answer is the current value plus one for a first-try
      // correct. Reading the pre-answer value would fire the prompt one
      // answer late.
      const streakAfter = result.isCorrect && result.attempts === 1
        ? progress.correctStreak + 1
        : 0;

      // Feynman interstitial on hot streaks (never in one-shot or quick modes)
      if (result.isCorrect && !session?.oneShot && !session?.quick && isFeynmanDue(streakAfter)) {
        setQuestionForFeynman(currentQuestion);
        setPhase("feynman");
      } else {
        setPhase("feedback");
      }
    }
    // In non-challenge modes a wrong answer stays on the question for retry.
    return result;
  }, [submitAnswer, currentQuestion, recordAnswer, session?.oneShot, session?.quick, progress.correctStreak]);

  // Challenge timer: runs only while a question is on screen. Expiry fires
  // exactly once because the timeout transition leaves the question phase.
  useEffect(() => {
    if (mode !== "challenge" || phase !== "question") return;
    if (!session || session.timer === undefined || !currentQuestion) return;

    if (session.timer <= 0) {
      handleAnswer("", true);
      return;
    }

    const interval = setInterval(() => {
      updateTimer(session.timer! - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [mode, phase, session, currentQuestion, handleAnswer, updateTimer]);

  const handleContinue = useCallback(() => {
    setLastAnswer(null);
    if (isSessionComplete) {
      setPhase("summary");
      if (sessionStats) {
        recordSession({
          mode,
          questionsAnswered: sessionStats.totalAnswered,
          correctFirstTry: sessionStats.correctFirstTry,
          mastered: getMasteredFallacies().length,
          duration: sessionStats.duration,
        });
        if (mode === "daily") {
          // The store keeps one daily entry per date, so this is safe even
          // if a stale tab or a replay path gets here twice.
          recordDailyResult(today, sessionStats.totalCorrect, sessionStats.totalQuestions);
        }
      }
    } else {
      nextQuestion();
      setPhase("question");
    }
  }, [isSessionComplete, sessionStats, mode, getMasteredFallacies, recordSession, recordDailyResult, nextQuestion, today]);

  const handleFeynmanDone = useCallback(() => setPhase("feedback"), []);

  const handleExit = useCallback(() => {
    endSession();
    onExit();
  }, [endSession, onExit]);

  // Personal best among previously recorded challenge sessions
  const personalBest = useMemo(() => {
    const past = progress.sessionHistory.filter(s => s.mode === "challenge");
    if (past.length === 0) return undefined;
    return Math.max(...past.map(s => s.correctFirstTry));
  }, [progress.sessionHistory]);

  // Focus-next takeaway: the fallacy missed most in this session
  const takeaway = useMemo(() => {
    if (!session || phase !== "summary") return null;
    const wrong = new Map<string, number>();
    for (const a of session.answers) {
      if (a.isCorrect && a.attempts === 1) continue;
      const q = session.questions.find(x => x.id === a.questionId);
      if (q) wrong.set(q.fallacy_name, (wrong.get(q.fallacy_name) ?? 0) + 1);
    }
    if (wrong.size === 0) return null;
    const [name] = [...wrong.entries()].sort((a, b) => b[1] - a[1])[0];
    return name;
  }, [phase, session]);

  const handleRestart = useCallback(() => {
    endSession();
    startSession(mode, categoryFilter, contextFilter, sessionOptions);
    setPhase("question");
    setLastAnswer(null);
  }, [endSession, startSession, mode, categoryFilter, contextFilter, sessionOptions]);

  const progressInfo = getProgressInSession();

  if (!session || !currentQuestion) return null;

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-10 border-b bg-card">
        <div className="mx-auto flex h-14 max-w-3xl items-center gap-4 px-4">
          <Button variant="ghost" onClick={handleExit} className="-ml-3 px-3">
            <ArrowLeft aria-hidden className="h-4 w-4" />
            Exit
          </Button>
          {phase !== "summary" && (
            <>
              <ProgressBar
                className="flex-1"
                label="Session progress"
                value={(progressInfo.current / progressInfo.total) * 100}
              />
              <span data-testid="counter" className="font-mono text-sm text-muted-foreground">
                {progressInfo.current} / {progressInfo.total}
              </span>
            </>
          )}
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6 md:py-10">
        <h1 className="sr-only">{MODE_TITLES[mode]}</h1>
        {phase === "summary" && sessionStats ? (
          <SessionSummary
            stats={sessionStats}
            mode={mode}
            onRestart={handleRestart}
            onHome={handleExit}
            streak={progress.streak.current}
            masteredCount={getMasteredFallacies().length}
            totalFallacies={enhancedFallacies.length}
            personalBest={personalBest}
            takeaway={takeaway}
          />
        ) : phase === "feynman" && questionForFeynman ? (
          <FeynmanChallenge question={questionForFeynman} onDone={handleFeynmanDone} />
        ) : phase === "feedback" ? (
          <FeedbackPanel
            question={currentQuestion}
            attempts={lastAnswer?.attempts || 0}
            isCorrect={lastAnswer?.isCorrect ?? false}
            timedOut={lastAnswer?.timedOut ?? false}
            selectedAnswer={lastAnswer?.selectedAnswer ?? null}
            masteryUp={lastAnswer?.isCorrect ? progress.lastMasteryUp : null}
            onContinue={handleContinue}
          />
        ) : (
          <QuestionCard
            key={currentQuestion.id}
            question={currentQuestion}
            onAnswer={handleAnswer}
            timer={session.timer}
          />
        )}
      </main>
    </div>
  );
}
