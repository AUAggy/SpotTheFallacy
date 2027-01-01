import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useProgress } from "@/hooks/useProgress";

const FIELD = "h-32 w-full rounded border bg-background p-3 font-mono text-xs";

const ROW = "flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between";
const ACTION = "shrink-0 sm:w-48";

export function SettingsPanel() {
  const { progress, exportProgress, importProgress, resetProgress } = useProgress();
  const [open, setOpen] = useState<"export" | "import" | "reset" | null>(null);
  const [backup, setBackup] = useState("");
  const [message, setMessage] = useState("");

  const show = (panel: typeof open) => {
    setOpen(open === panel ? null : panel);
    setMessage("");
  };
  const finish = (text: string) => {
    setOpen(null);
    setBackup("");
    setMessage(text);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(exportProgress());
      setMessage("Backup copied.");
    } catch {
      setMessage("The browser blocked copying. Select the text and copy it by hand.");
    }
  };

  const restore = () => {
    if (importProgress(backup)) finish("Progress restored.");
    else setMessage("That isn't a Spot The Fallacy backup. Paste the whole text, from the first { to the last }.");
  };

  return (
    <div className="space-y-3 sm:space-y-4">
      <header className="pb-4">
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="mt-2 text-muted-foreground">
          Your progress lives in this browser. Clearing site data deletes it, so keep a backup if you care about your streak.
        </p>
      </header>

      <section className="card space-y-4">
        <div className={ROW}>
          <div>
            <h2 className="label mb-1">Back up</h2>
            <p>Copy your progress as text and keep it somewhere safe.</p>
          </div>
          <Button variant="outline" className={ACTION} aria-expanded={open === "export"} onClick={() => show("export")}>
            Back up progress
          </Button>
        </div>
        {open === "export" && (
          <div className="space-y-2">
            <textarea aria-label="Backup text" readOnly value={exportProgress()} className={FIELD} />
            <Button onClick={copy}>Copy backup</Button>
          </div>
        )}
      </section>

      <section className="card space-y-4">
        <div className={ROW}>
          <div>
            <h2 className="label mb-1">Restore</h2>
            <p>Paste a backup to replace the progress on this device.</p>
          </div>
          <Button variant="outline" className={ACTION} aria-expanded={open === "import"} onClick={() => show("import")}>
            Restore a backup
          </Button>
        </div>
        {open === "import" && (
          <div className="space-y-2">
            <textarea
              aria-label="Paste your backup"
              placeholder="Paste your backup here"
              value={backup}
              onChange={e => setBackup(e.target.value)}
              className={FIELD}
            />
            <Button onClick={restore} disabled={!backup.trim()}>Restore</Button>
          </div>
        )}
      </section>

      <section className="card space-y-4">
        <div className={ROW}>
          <div>
            <h2 className="label mb-1">Delete</h2>
            <p>Start again from zero on this device.</p>
          </div>
          <Button variant="danger" className={ACTION} aria-expanded={open === "reset"} onClick={() => show("reset")}>
            Delete all progress
          </Button>
        </div>
        {open === "reset" && (
          <div className="space-y-3">
            <p>
              This deletes your answers ({progress.totalQuestionsAnswered} so far), your mastery and your streaks. There is no undo.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button variant="danger" onClick={() => { resetProgress(); finish("Progress deleted."); }}>
                Delete everything
              </Button>
              <Button variant="outline" onClick={() => show(null)}>Keep it</Button>
            </div>
          </div>
        )}
      </section>

      <p role="status">{message}</p>
    </div>
  );
}
