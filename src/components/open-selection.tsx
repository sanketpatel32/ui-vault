import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { unpackPicks } from "@/lib/packed-picks";
import { EmptyState } from "./empty-state";

export function OpenSelection({ code }: { code: string }) {
  const [params, setParams] = useSearchParams();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let alive = true;
    unpackPicks(code).then(
      (ids) => {
        if (!alive) return;
        const next = new URLSearchParams(params);
        next.set("pick", ids);
        setParams(next, { replace: true });
      },
      () => {
        if (alive) setFailed(true);
      },
    );
    return () => {
      alive = false;
    };
  }, [code, params, setParams]);
  if (failed)
    return (
      <EmptyState
        title="Couldn’t open this selection"
        description={
          !code.startsWith("i.") && typeof DecompressionStream === "undefined"
            ? "This browser can’t expand compact links. Try an updated browser or use the original link."
            : "This link may be incomplete or use a newer catalog. Refresh the page or scan the code again."
        }
        action={
          <Link className="vault-control" to="/">
            Explore components
          </Link>
        }
      />
    );
  return (
    <p role="status" className="py-12 text-center text-sm text-muted-fg">
      Opening shared selection…
    </p>
  );
}
