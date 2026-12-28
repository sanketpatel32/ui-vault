import { Component, type ErrorInfo, type ReactNode } from "react";
import { reloadLatest } from "@/lib/release";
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
  return (
    <div
      role="alert"
      className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center"
    >
      <h1 className="text-2xl font-semibold tracking-tight">Something went wrong</h1>
      <p className="max-w-md text-sm leading-relaxed text-muted-fg">
        Reload this page or reset the theme and browsing history. Your bookmarks, collections and
        project notes will be kept.
      </p>
      <pre className="max-w-md overflow-auto rounded-lg border border-border bg-panel px-3 py-2 text-left font-mono text-xs text-muted-fg">
        {error.message || String(error)}
      </pre>
      <div className="flex flex-wrap justify-center gap-2">
        <Button onClick={reloadLatest}>Reload latest version</Button>
        <Button variant="outline" onClick={resetDisplayAndReload}>
          Reset theme and history
        </Button>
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
