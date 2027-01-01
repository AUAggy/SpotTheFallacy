import { Button } from "@/components/ui/button";
import { ProgressBar } from "@/components/ProgressBar";
import { enhancedFallacies, getAllCategories } from "@/data/enhancedData";
import { getMasteryInfo, MasteryLevel } from "@/data/types";
import { useProgress } from "@/hooks/useProgress";
import { guideUrl } from "@/lib/slug";
import { cn } from "@/lib/utils";

const LEVELS: [MasteryLevel, string][] = [
  ["learning", "Still learning"],
  ["proficient", "Nearly there"],
  ["master", "Mastered"],
  ["unseen", "Not seen yet"],
];

export function StatsDashboard({ onPractice }: { onPractice: (name: string) => void }) {
  const { progress, getCategoryMastery } = useProgress();
  const graded = enhancedFallacies.map(f => ({ name: f.name, ...getMasteryInfo(progress.fallacyStats[f.name]) }));
  const weakest = graded
    .filter(f => f.level === "learning")
    .sort((a, b) => a.percentage - b.percentage)
    .slice(0, 3);

  const totals: [string, string | number][] = [
    ["Questions answered", progress.totalQuestionsAnswered],
    ["Sessions finished", progress.sessionsCompleted],
    ["Mastered", `${graded.filter(f => f.level === "master").length} of ${graded.length}`],
    ["Current streak", progress.streak.current],
    ["Longest streak", progress.streak.longest],
  ];

  return (
    <div className="space-y-3 sm:space-y-4">
      <header className="pb-4">
        <h1 className="text-3xl font-bold">Your progress</h1>
        <p className="mt-2 text-muted-foreground">
          A fallacy counts as mastered at 90%, with at least three right on the first try.
        </p>
      </header>

      {weakest.length > 0 && (
        <section className="card">
          <h2 className="label">Practice these next</h2>
          <div className="flex flex-wrap gap-2">
            {weakest.map(({ name, percentage }) => (
              <Button key={name} variant="outline" onClick={() => onPractice(name)}>
                {name}
                <span className="font-mono text-xs text-muted-foreground">{Math.round(percentage)}%</span>
              </Button>
            ))}
          </div>
        </section>
      )}

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-6 sm:gap-4">
        {totals.map(([term, value], i) => (
          <div key={term} className={cn("card flex flex-col-reverse justify-end", i < 3 ? "sm:col-span-2" : "sm:col-span-3", i === 2 && "col-span-2")}>
            <dt className="text-sm text-muted-foreground">{term}</dt>
            <dd className="font-mono text-2xl font-bold">{value}</dd>
          </div>
        ))}
      </dl>

      <section className="card">
        <h2 className="label">By type</h2>
        <ul className="space-y-3">
          {getAllCategories().map(category => {
            const score = getCategoryMastery(category);
            return (
              <li key={category}>
                <div className="mb-1 flex justify-between">
                  {category}
                  <span className="font-mono text-sm">{Math.round(score)}%</span>
                </div>
                <ProgressBar value={score} label={category} />
              </li>
            );
          })}
        </ul>
      </section>

      {LEVELS.map(([level, title]) => {
        const group = graded.filter(f => f.level === level);
        if (group.length === 0) return null;
        return (
          <section key={level} className="card">
            <h2 className="label">{title} ({group.length})</h2>
            <ul className="gap-x-8 sm:columns-2">
              {group.map(({ name, percentage }) => (
                <li key={name} className="flex break-inside-avoid justify-between gap-4 py-1">
                  <a className="link" href={guideUrl(name)}>{name}</a>
                  {level !== "unseen" && <span className="font-mono text-sm">{Math.round(percentage)}%</span>}
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
