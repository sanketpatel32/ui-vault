import { Component, type ErrorInfo, type ReactNode } from "react";
import { moduleLoadFailed, reloadLatest } from "@/lib/release";
import { Button } from "@/components/ui/button";

interface RootErrorBoundaryProps {
  children: ReactNode;
}

interface RootErrorBoundaryState {
  error: Error | null;
}

function resetDisplayAndReload() {
  try {
    localStorage.removeItem("ui-vault:theme");
    localStorage.removeItem("ui-vault:recents");
  } catch {
    // storage unavailable — reload anyway
  }
  reloadLatest();
}

function CrashScreen({ error }: { error: Error }) {
  const message = error.message || String(error);
  const downloadFailed = moduleLoadFailed(message);
  return (
    <div
      role="alert"
      className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center"
    >
      <h1 className="text-2xl font-semibold tracking-tight">
        {downloadFailed ? "Part of UI Vault couldn’t load" : "Something went wrong"}
      </h1>
      <p className="max-w-md text-sm leading-relaxed text-muted-fg">
        {downloadFailed
          ? "Check your connection and reload to try again. This keeps your current link and saved items."
          : "Reload this page or reset the theme and browsing history. Your bookmarks, collections and project notes will be kept."}
      </p>
      <details className="w-full max-w-md text-sm text-muted-fg">
        <summary className="cursor-pointer">Error details</summary>
        <pre className="mt-2 max-h-56 overflow-auto whitespace-pre-wrap rounded-lg border border-border bg-panel px-3 py-2 text-left font-mono text-xs [overflow-wrap:anywhere]">
          {message}
        </pre>
      </details>
      <div className="flex flex-wrap justify-center gap-2">
        <Button onClick={reloadLatest}>Reload latest version</Button>
        {!downloadFailed && (
          <Button variant="outline" onClick={resetDisplayAndReload}>
            Reset theme and history
          </Button>
        )}
      </div>
    </div>
  );
}

export class RootErrorBoundary extends Component<RootErrorBoundaryProps, RootErrorBoundaryState> {
  constructor(props: RootErrorBoundaryProps) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error: Error): RootErrorBoundaryState {
    return { error };
  }

  override componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("UI Vault crashed:", error, errorInfo);
  }

  override render() {
    return this.state.error ? <CrashScreen error={this.state.error} /> : this.props.children;
  }
}
