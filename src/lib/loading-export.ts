import hook from "./use-loading-indicator.ts?raw";
import { loadingExample } from "./loading-code";
import { controls, indicators, type Timing } from "./loading-lab";

export function loadingContent(id: string, timing: Timing, amicro?: string) {
  if (!indicators.some((item) => item.id === id)) throw Error("Choose a live indicator");
  for (const { key, min, max } of controls) {
    const value = timing[key];
    if (!Number.isInteger(value) || value < min || value > max || value % 50 !== 0)
      throw Error("Invalid timing");
  }
  const name = id.startsWith("genloaders-") ? "LoadingState" : "LoadingIndicator";
  if (id.startsWith("amicro-") !== !!amicro) throw Error("Missing or mismatched indicator source");
  return `${amicro ?? '"use client";\n\n' + loadingExample(id, "lab")}

import type { ReactNode } from "react";
${hook.trim()}

// Pass your request's pending flag. No simulated delay is added to the request.
export default function LoadingContent({ pending, children }: {
  pending: boolean;
  children: ReactNode;
}) {
  const visible = useLoadingIndicator(pending, ${timing.delay}, ${timing.minimum});
  if (!pending && !visible) return <>{children}</>;
  return (
    <div role="status" aria-label="Loading">
      {visible && <div aria-hidden="true"><${name} /></div>}
    </div>
  );
}
`;
}

export function loadingDemo(request: number) {
  return `import { useEffect, useRef, useState } from "react";
import LoadingContent from "../LoadingContent";

export default function Demo() {
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState("Ready");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  function run() {
    window.clearTimeout(timer.current);
    if (pending) {
      setPending(false);
      setResult("Cancelled");
      return;
    }
    setPending(true);
    timer.current = window.setTimeout(() => {
      setResult("Results loaded");
      setPending(false);
    }, ${request});
  }

  return (
    <div className="grid justify-items-center gap-4">
      <div className="grid min-h-28 place-items-center">
        <LoadingContent pending={pending}>{result}</LoadingContent>
      </div>
      <button type="button" onClick={run} className="cursor-pointer rounded-lg border px-4 py-2">
        {pending ? "Cancel" : "Run ${request} ms request"}
      </button>
    </div>
  );
}
`;
}
