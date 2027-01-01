import { useCallback, useEffect, useRef, useState } from "react";
import { BarChart3, Moon, SearchCheck, Settings, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { ContextTag, FallacyCategory, LearningMode } from "@/data/types";
import { enhancedFallacies } from "@/data/enhancedData";
import { fallacySlug } from "@/lib/slug";
import { Button } from "@/components/ui/button";
import { Footer } from "@/components/Footer";
import { Home } from "@/components/Home";
import { SettingsPanel } from "@/components/settings/SettingsPanel";
import { StatsDashboard } from "@/components/stats/StatsDashboard";
import { TrainingSession } from "@/components/training/TrainingSession";

export interface SessionRequest {
  mode: LearningMode;
  category?: FallacyCategory;
  context?: ContextTag;
  count?: number;
  fallacies?: string[];
}

type View = "home" | "stats" | "settings" | SessionRequest;

const practice = (name: string): SessionRequest => ({ mode: "training", count: 3, fallacies: [name] });

const Index = () => {
  const [view, setView] = useState<View>("home");
  const { resolvedTheme, setTheme } = useTheme();
  const dark = resolvedTheme === "dark";

  // Keep the browser/PWA chrome color in sync with the active skin.
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#0e1525" : "#f5f3ed");
  }, [dark]);

  // Every view except home sits on one extra history entry, so the browser's
  // Back button returns home instead of leaving the site.
  const atHome = useRef(true);
  const open = useCallback((next: View) => {
    if (atHome.current) window.history.pushState(null, "");
    atHome.current = false;
    setView(next);
  }, []);
  const goHome = useCallback(() => window.history.back(), []);

  useEffect(() => {
    const onPop = () => {
      atHome.current = true;
      setView("home");
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // Field guide pages link here as /?practice=straw-man
  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get("practice");
    if (!slug) return;
    window.history.replaceState(null, "", "/");
    const fallacy = enhancedFallacies.find(f => fallacySlug(f.name) === slug);
    if (fallacy) open(practice(fallacy.name));
  }, [open]);

  if (typeof view === "object") {
    return (
      <TrainingSession
        mode={view.mode}
        categoryFilter={view.category}
        contextFilter={view.context}
        questionCount={view.count}
        fallacyFilter={view.fallacies}
        onExit={goHome}
      />
    );
  }

  const toggle = (target: "stats" | "settings") => (view === target ? goHome() : open(target));

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b bg-card">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4">
          <a
            href="/"
            className="flex items-center gap-2 font-mono text-sm font-semibold sm:text-base"
            onClick={e => {
              if (e.metaKey || e.ctrlKey || e.shiftKey) return;
              e.preventDefault();
              if (view !== "home") goHome();
            }}
          >
            <SearchCheck aria-hidden className="h-5 w-5 text-primary" />
            Spot The Fallacy
          </a>
          <nav className="-mr-3 flex">
            <Button variant="ghost" className="px-3" aria-label="Stats" aria-pressed={view === "stats"} onClick={() => toggle("stats")}>
              <BarChart3 aria-hidden className="h-4 w-4" />
              <span className="hidden sm:inline">Stats</span>
            </Button>
            <Button variant="ghost" className="px-3" aria-label="Settings" aria-pressed={view === "settings"} onClick={() => toggle("settings")}>
              <Settings aria-hidden className="h-4 w-4" />
              <span className="hidden sm:inline">Settings</span>
            </Button>
            <Button
              variant="ghost"
              className="px-3"
              aria-label={dark ? "Use light theme" : "Use dark theme"}
              onClick={() => setTheme(dark ? "light" : "dark")}
            >
              {dark ? <Sun aria-hidden className="h-4 w-4" /> : <Moon aria-hidden className="h-4 w-4" />}
            </Button>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 md:py-12">
        {view === "home" && <Home onStart={open} />}
        {view === "stats" && <StatsDashboard onPractice={name => open(practice(name))} />}
        {view === "settings" && <SettingsPanel />}
      </main>

      <Footer />
    </div>
  );
};

export default Index;
