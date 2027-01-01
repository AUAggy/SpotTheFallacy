import { Component, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { STORAGE_KEY } from "@/hooks/useProgress";

/** Last resort: a readable page with a way out, instead of a blank one. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="mx-auto max-w-xl space-y-4 px-4 py-16">
        <h1 className="text-2xl font-bold">Something broke, and it wasn't your logic.</h1>
        <p>Reload first. If this page comes back, your saved progress may be damaged and clearing it should help.</p>
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => window.location.reload()}>Reload</Button>
          <Button
            variant="danger"
            onClick={() => {
              localStorage.removeItem(STORAGE_KEY);
              window.location.reload();
            }}
          >
            Clear progress and reload
          </Button>
        </div>
      </main>
    );
  }
}
