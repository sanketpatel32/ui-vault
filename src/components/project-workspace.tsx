import { useState } from "react";
import type { EntrySummary } from "@/data";
import { sourceById } from "@/lib/registry";
import { useTheme } from "@/lib/theme";
import { DemoFrame } from "./demo-frame";
import { Modal } from "./modal";
import { ProjectDownload } from "./project-download";
import { SplitView, type SplitLayout } from "./split-view";

export default function ProjectWorkspace({
  items,
  onClose,
}: {
  items: EntrySummary[];
  onClose: () => void;
}) {
  const theme = useTheme();
  const [layout, setLayout] = useState<SplitLayout>(() => ({
    first: 0,
    second: 1,
    stacked: window.innerWidth < 720,
    percent: 50,
  }));
  const titles = items.map((item) => item.name + " · " + sourceById.get(item.source)!.name);
  return (
    <Modal
      title="Split workspace"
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
      <div className="mt-3 flex flex-wrap items-center justify-end gap-3">
        <p className="mr-auto flex-1 basis-60 text-xs leading-relaxed text-muted-fg">
          The ZIP opens this pair and layout. All {items.length} examples are included with their
          original settings.
        </p>
        <ProjectDownload
          theme={theme}
          ids={items.map((item) => item.id)}
          settings={{ split: layout }}
        />
      </div>
    </Modal>
  );
}
