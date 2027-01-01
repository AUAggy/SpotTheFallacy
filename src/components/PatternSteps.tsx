/** The fallacy's shape in three steps: what is said, the move, the result. */
export function PatternSteps({ steps }: { steps: readonly string[] }) {
  return (
    <ol className="divide-y border-y">
      {steps.map((step, i) => (
        <li key={step} className="flex gap-4 py-2">
          <span aria-hidden className="font-mono text-primary">{i + 1}</span>
          {step}
        </li>
      ))}
    </ol>
  );
}
