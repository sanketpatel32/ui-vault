import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-28 text-center">
      <h1 className="text-gradient font-mono text-7xl font-semibold tracking-tight">
        404<span className="sr-only"> — Page not found</span>
      </h1>
      <p className="max-w-sm text-sm leading-relaxed text-muted-fg">
        We couldn’t find this page in UI Vault.
      </p>
      <Button asChild variant="outline">
        <Link to="/">Explore components</Link>
      </Button>
    </div>
  );
}
