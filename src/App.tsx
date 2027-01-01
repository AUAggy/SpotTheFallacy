import { ThemeProvider } from "next-themes";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { ProgressProvider } from "@/hooks/useProgress";
import Index from "./pages/Index";

const App = () => (
  <ErrorBoundary>
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <ProgressProvider>
        <Index />
      </ProgressProvider>
    </ThemeProvider>
  </ErrorBoundary>
);

export default App;
