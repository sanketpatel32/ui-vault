import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, PanelsTopLeft } from "lucide-react";
import type { EntrySummary } from "@/data";
import { sourceById, useFullEntry } from "@/lib/registry";
import { Select } from "@/components/ui/input";
import { LicenseBadge } from "@/components/license-badge";
import { PreviewFrame } from "@/components/preview-frame";
import { CopyButton } from "@/components/copy-button";
import { shortlistLink } from "@/lib/shortlist";
import { ShortlistButton } from "@/components/shortlist-button";
import { StarButton } from "./star-button";
import { CollectionButton } from "./collection-button";
import { CodeBlock } from "@/components/code-block";
import { ProjectButton, WorkspaceButton } from "./project-button";

export function Comparison({ item }: { item: EntrySummary }) {
  const { entry, failed } = useFullEntry(item);
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <Link
          state={{ fromCatalog: true }}
          className="inline-flex items-center gap-1 font-semibold tracking-tight hover:text-accent-text"
          to={"/component/" + item.id}
        >
          {item.name}
          <ArrowUpRight size={16} />
        </Link>
        <LicenseBadge license={item.license} />
        <div className="ml-auto flex items-center">
          <ShortlistButton entry={item} compact />
          <CollectionButton entry={item} />
          <StarButton id={item.id} />
        </div>
      </div>
      {item.previewKey ? (
        <PreviewFrame key={item.id} name={item.name} previewKey={item.previewKey} />
      ) : (
        <div className="rounded-xl border border-border bg-panel p-5 text-sm text-muted-fg">
          No local preview.{" "}
          {entry && (
            <a
              className="text-accent-text underline"
              href={entry.sourceUrl}
              target="_blank"
              rel="noreferrer"
            >
              Open documentation
            </a>
          )}
        </div>
      )}
      <p className="text-sm leading-relaxed text-muted-fg">{item.description}</p>
      {entry?.install ? (
        <CodeBlock code={entry.install} />
      ) : (
        <p role="status" className="text-sm text-muted-fg">
          {failed || entry ? "Couldn’t load the install command." : "Loading install command…"}
        </p>
      )}
    </>
  );
}

export function CompareSaved({ items }: { items: EntrySummary[] }) {
  const [ids, setIds] = useState([items[0].id, items[1].id]);
  const first = items.find((e) => e.id === ids[0]) ?? items[0];
  const second =
    items.find((e) => e.id === ids[1] && e.id !== first.id) ??
    items.find((e) => e.id !== first.id)!;
  const pair = [first, second];
  const link = shortlistLink(pair, true);
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {first.previewKey && second.previewKey && (
        <div className="flex flex-wrap items-center gap-2 md:col-span-2">
          <Link
            className="vault-control"
            state={{ fromVault: true }}
            to={
              "/playground/" +
              first.id +
              "?" +
              new URLSearchParams({ with: second.id, w: "560", h: "600" })
            }
          >
            <PanelsTopLeft size={16} /> Open both in playground
          </Link>
          <ProjectButton items={pair} />
          <WorkspaceButton items={pair} />
          <span className="text-xs text-muted-fg">
            Match sizes and themes or inspect styles side by side.
          </span>
        </div>
      )}
      {pair.map((item, i) => (
        <section key={i === 0 ? "first" : "second"} className="min-w-0 space-y-4">
          <Select
            aria-label={i === 0 ? "First component" : "Second component"}
            className="w-full"
            value={item.id}
            onChange={(e) => setIds(pair.map((v, j) => (i === j ? e.target.value : v.id)))}
          >
            {items.map((e) => (
              <option key={e.id} value={e.id} disabled={e.id === pair[1 - i].id}>
                {sourceById.get(e.source)?.name} · {e.name}
                {e.previewKey ? " · Live" : ""}
              </option>
            ))}
          </Select>
          <Comparison key={item.id} item={item} />
        </section>
      ))}
      <div className="flex flex-wrap gap-2 md:col-span-2">
        {link && <CopyButton key={link} text={link} label="Copy comparison link" showLabel />}
        <CopyButton entries={pair} label="Copy both install commands" showLabel />
      </div>
    </div>
  );
}
