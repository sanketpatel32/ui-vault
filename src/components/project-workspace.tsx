import { useState } from "react";
import type { PackageCheck } from "@/lib/package-check";
import type { EntrySummary } from "@/data";
import { sourceById } from "@/lib/registry";
import { splitPath } from "@/lib/project";
import { CopyButton } from "./copy-button";
import { useTheme } from "@/lib/theme";
import { PhoneLink } from "./phone-link";
import { DemoFrame } from "./demo-frame";
import { Modal } from "./modal";
import { ProjectPackages } from "./project-packages";
import { ProjectDownload } from "./project-download";
import { SplitView, type SplitLayout } from "./split-view";

export default function ProjectWorkspace({
  check,
  items,
  initial,
  onClose,
}: {
  items: EntrySummary[];
  check?: PackageCheck;
  initial?: SplitLayout;
  onClose: () => void;
}) {
  const theme = useTheme();
  const [layout, setLayout] = useState<SplitLayout>(() => ({
    first: 0,
    second: 1,
    stacked: !!initial?.stacked || window.innerWidth < 720,
    percent: initial?.percent ?? 50,
  }));
  const href = new URL(
    splitPath(items, layout).slice(1),
    new URL(import.meta.env.BASE_URL, window.location.origin),
  ).href;
  const titles = items.map((item) => item.name + " · " + sourceById.get(item.source)!.name);
  return (
    <Modal
      title="Split workspace"
      actions={<PhoneLink url={href} className="ml-auto" />}
      onClose={onClose}
      className="w-[min(96vw,88rem)] p-3 sm:p-5 max-h-[96dvh]"
    >
      <SplitView
        titles={titles}
        layout={layout}
        setLayout={setLayout}
        renderExample={(index) => (
          <DemoFrame
            previewKey={items[index].previewKey!}
            theme={theme}
            name={titles[index]}
            className="block size-full border-0"
          />
        )}
      />
      <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
        <p className="mr-auto flex-1 basis-60 text-xs leading-relaxed text-muted-fg">
          The link shares this pair and layout. The ZIP includes all {items.length} examples. Edits
          inside demos stay here.
        </p>
        <CopyButton
          key={href}
          text={href}
          label="Copy pair link"
          showLabel
          className="max-sm:px-2 max-sm:text-xs"
        />
        <ProjectPackages items={items} split check={check} />
        <ProjectDownload
          theme={theme}
          ids={items.map((item) => item.id)}
          settings={{ split: layout }}
        />
      </div>
    </Modal>
  );
}
