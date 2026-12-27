import type { EntrySummary } from "@/data";
import { installPreference } from "@/lib/store";
import { installCommands } from "@/lib/registry";

import { CopyAction, type CopyOptions } from "./copy-action";

type Props = ({ text: string; entries?: never } | { entries: EntrySummary[]; text?: never }) &
  CopyOptions;

export function CopyButton({ text, entries, ...options }: Props) {
  return (
    <CopyAction
      {...options}
      text={entries ? () => installCommands(entries, installPreference.getSnapshot()[0]) : text}
    />
  );
}
