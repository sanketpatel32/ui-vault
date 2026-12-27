import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Download,
  FileArchive,
  ImagePlus,
  FolderOpen,
  RotateCcw,
  Trash2,
} from "lucide-react";
import {
  Gallery,
  sampleGallery,
  type GalleryImage,
} from "@/showcase/embla/thumbnail-gallery/preview";
import template from "@/showcase/embla/thumbnail-gallery/preview.tsx?raw";
import {
  galleryIssue,
  gallerySource,
  maxPhotos,
  movePhoto,
  processPhoto,
  type GallerySpec,
} from "@/lib/gallery";
import { downloadBlob, downloadText } from "@/lib/download";
import { sourceById } from "@/lib/registry";
import { useTheme } from "@/lib/theme";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { GalleryDrafts } from "@/components/gallery-drafts";
import { CodeBlock } from "@/components/code-block";

type Photo = GalleryImage & { key: string };
const samples = sampleGallery.slides.map((slide, i) => ({ ...slide, key: "sample-" + i }));

export default function GalleryStudio() {
  const theme = useTheme();
  function jump(id: string) {
    const control = document.getElementById(id);
    control?.focus({ preventScroll: true });
    control?.scrollIntoView({ block: "start" });
  }
  const [photos, setPhotos] = useState<Photo[]>(samples);
  const [title, setTitle] = useState(sampleGallery.title);
  const [fit, setFit] = useState(sampleGallery.fit);
  const [shape, setShape] = useState(sampleGallery.shape);
  const [drafts, setDrafts] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [undo, setUndo] = useState<Photo[]>();
  const isSample = photos[0]?.key.startsWith("sample-");
  const issue = galleryIssue(photos);
  const spec: GallerySpec = { title: title.trim() || "Gallery", fit, shape, slides: photos };
  const busy = !!status;
  function changePhoto(index: number, patch: Partial<GalleryImage>) {
    setPhotos(photos.map((photo, i) => (i === index ? { ...photo, ...patch } : photo)));
    setUndo(undefined);
  }
  async function add(files: File[]) {
    const base = isSample ? [] : photos;
    if (files.length + base.length > maxPhotos) {
      setError("Choose up to " + (maxPhotos - base.length) + " more images.");
      return;
    }
    setError("");
    const next: Photo[] = [];
    const failed: string[] = [];
    try {
      for (const [i, file] of files.entries()) {
        setStatus("Preparing image " + (i + 1) + " of " + files.length + "…");
        try {
          const src = await processPhoto(file);
          next.push({ key: crypto.randomUUID(), src, caption: "", alt: "" });
        } catch (err) {
          failed.push(
            "File " +
              (i + 1) +
              " (“" +
              file.name +
              "”) could not be added. " +
              (err as Error).message,
          );
        }
      }
      if (next.length) {
        setPhotos([...base, ...next]);
        if (!base.length && title === sampleGallery.title) setTitle("My gallery");
        setUndo(undefined);
      }
      setError(failed.join(" "));
    } finally {
      setStatus("");
    }
  }
  async function save(project: boolean) {
    setError("");
    setStatus("Preparing download…");
    try {
      if (project) {
        const { galleryArchive } = await import("@/lib/project-archive");
        downloadBlob(await galleryArchive(spec, theme), "gallery-project.zip");
      } else downloadText(gallerySource(template, spec), "MyGallery.tsx", "text/plain");
    } catch {
      setError("Couldn’t create the download. Try fewer images or a smaller file.");
    } finally {
      setStatus("");
    }
  }
  return (
    <div className="@container min-w-0 space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Gallery Studio</h1>
          <p className="mt-1.5 text-sm text-muted-fg">
            Images stay in this tab. Save a draft before leaving to keep your edits.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <label className="relative inline-flex min-h-10 cursor-pointer items-center gap-2 overflow-hidden rounded-lg bg-accent-solid px-4 text-sm font-medium text-accent-fg focus-within:ring-2 focus-within:ring-ring has-disabled:opacity-50">
            <ImagePlus size={17} />
            {isSample || !photos.length ? "Choose images" : "Add images"}
            <input
              type="file"
              multiple
              accept="image/png,image/jpeg,image/webp"
              disabled={busy || photos.length >= maxPhotos}
              className="absolute inset-0 w-full cursor-pointer opacity-0"
              onChange={(e) => {
                const files = Array.from(e.currentTarget.files ?? []);
                e.currentTarget.value = "";
                if (files.length) void add(files);
              }}
            />
          </label>
          <button
            type="button"
            className="vault-control min-h-10"
            disabled={busy}
            aria-haspopup="dialog"
            onClick={() => setDrafts(true)}
          >
            <FolderOpen size={16} />
            Drafts
          </button>
          <button
            type="button"
            className="vault-control @min-[840px]:hidden"
            onClick={() => jump("gallery-edit")}
          >
            Edit details
          </button>
        </div>
      </header>
      {drafts && (
        <GalleryDrafts
          spec={{ ...spec, title }}
          samples={sampleGallery.slides}
          onClose={() => setDrafts(false)}
          onRestore={(next) => {
            setTitle(next.title);
            setShape(next.shape);
            setFit(next.fit);
            setPhotos(next.slides.map((slide) => ({ ...slide, key: crypto.randomUUID() })));
            setUndo(undefined);
            setError("");
            setDrafts(false);
          }}
        />
      )}
      {error && (
        <p
          role="alert"
          className="text-sm leading-relaxed text-warning-text [overflow-wrap:anywhere]"
        >
          {error}
        </p>
      )}
      {status && (
        <p role="status" className="text-sm text-muted-fg">
          {status}
        </p>
      )}
      <div className="grid items-start gap-5 @min-[840px]:grid-cols-[minmax(20rem,1fr)_minmax(0,1.5fr)]">
        <section
          id="gallery-edit"
          tabIndex={-1}
          aria-label="Gallery settings"
          className="min-w-0 scroll-mt-24 space-y-4 rounded-2xl border border-border bg-panel p-4 sm:p-5"
        >
          <label className="grid gap-2 text-sm font-medium">
            Gallery title
            <Input
              className="bg-bg"
              value={title}
              maxLength={80}
              placeholder="Gallery"
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="grid min-w-0 gap-2 text-sm font-medium">
              Frame
              <Select
                className="min-w-0 bg-bg"
                value={shape}
                onChange={(e) => setShape(e.target.value as GallerySpec["shape"])}
              >
                <option value="wide">Wide</option>
                <option value="square">Square</option>
                <option value="portrait">Portrait</option>
              </Select>
            </label>
            <label className="grid min-w-0 gap-2 text-sm font-medium">
              Image fit
              <Select
                className="min-w-0 bg-bg"
                value={fit}
                onChange={(e) => setFit(e.target.value as GallerySpec["fit"])}
              >
                <option value="cover">Fill frame</option>
                <option value="contain">Fit inside</option>
              </Select>
            </label>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4">
            <h2 className="font-semibold">
              Images ({photos.length}/{maxPhotos})
            </h2>
            {undo && (
              <button
                className="vault-control"
                disabled={busy}
                onClick={() => {
                  setPhotos(undo);
                  setUndo(undefined);
                }}
              >
                <RotateCcw size={14} />
                Undo removal
              </button>
            )}
          </div>
          <p className="text-xs leading-relaxed text-muted-fg">
            {isSample ? "Choosing images replaces these samples. " : ""}JPEG, PNG or WebP, up to 12
            MB each. Exports use static copies up to 2,048 px on the longest edge.
          </p>
          {!photos.length && (
            <Button
              variant="outline"
              disabled={busy}
              onClick={() => {
                setPhotos(samples);
                setUndo(undefined);
                setTitle(sampleGallery.title);
              }}
            >
              Load sample gallery
            </Button>
          )}
          <ol className="divide-y divide-border">
            {photos.map((photo, i) => (
              <li key={photo.key} className="space-y-2 py-3 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center gap-1">
                  <img
                    src={photo.src}
                    alt=""
                    width={60}
                    height={40}
                    className="mr-1 h-10 w-14 rounded-lg border border-border object-cover"
                  />
                  <span className="mr-auto text-sm font-medium">Image {i + 1}</span>
                  {([-1, 1] as const).map((delta) => (
                    <button
                      key={delta}
                      type="button"
                      disabled={busy || !photos[i + delta]}
                      className="vault-icon disabled:opacity-30"
                      aria-label={"Move image " + (i + 1) + (delta < 0 ? " up" : " down")}
                      onClick={() => {
                        setPhotos(movePhoto(photos, i, delta));
                        setUndo(undefined);
                      }}
                    >
                      {delta < 0 ? <ArrowUp size={16} /> : <ArrowDown size={16} />}
                    </button>
                  ))}
                  <button
                    className="vault-icon"
                    disabled={busy}
                    type="button"
                    aria-label={"Remove image " + (i + 1)}
                    onClick={() => {
                      setUndo(photos);
                      setPhotos(photos.filter((p) => p !== photo));
                      setError("");
                    }}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
                <label className="grid gap-1.5 text-xs font-medium">
                  Alt text<span className="sr-only"> for image {i + 1}</span>
                  <Input
                    value={photo.alt}
                    required
                    disabled={busy}
                    className="bg-bg"
                    maxLength={300}
                    id={"photo-alt-" + i}
                    placeholder="Describe the image"
                    onChange={(e) => changePhoto(i, { alt: e.target.value })}
                  />
                </label>
                <label className="grid gap-1.5 text-xs font-medium">
                  Caption (optional)<span className="sr-only"> for image {i + 1}</span>
                  <Input
                    className="bg-bg"
                    value={photo.caption}
                    disabled={busy}
                    maxLength={160}
                    placeholder="Defaults to alt text"
                    onChange={(e) => changePhoto(i, { caption: e.target.value })}
                  />
                </label>
              </li>
            ))}
          </ol>
          <button
            className="vault-control @min-[840px]:hidden"
            onClick={() => jump("gallery-preview")}
          >
            Back to preview
          </button>
        </section>
        <section
          id="gallery-preview"
          tabIndex={-1}
          aria-label="Gallery preview"
          className="order-first min-w-0 scroll-mt-24 space-y-4 @min-[840px]:order-last @min-[840px]:sticky @min-[840px]:top-24 @min-[840px]:max-h-[calc(100dvh-7.5rem)] @min-[840px]:overflow-y-auto"
        >
          <div className="overflow-hidden rounded-2xl border border-border bg-panel">
            <div className="preview-dots grid min-h-64 min-w-0 place-items-center bg-bg p-3 sm:p-5">
              <Gallery key={photos.map((p) => p.key).join(",")} {...spec} />
            </div>
            <div className="flex flex-wrap justify-end gap-2 border-t border-border p-3">
              <Button
                variant="outline"
                type="button"
                disabled={busy || !!issue}
                onClick={() => void save(false)}
              >
                <Download />
                Download .tsx
              </Button>
              <Button type="button" disabled={busy || !!issue} onClick={() => void save(true)}>
                <FileArchive />
                Download project ZIP
              </Button>
            </div>
          </div>
          {issue && (
            <p className="text-sm text-warning-text" role="status">
              {issue}{" "}
              {photos.length > 0 && (
                <button
                  className="cursor-pointer font-medium underline underline-offset-2"
                  onClick={() => {
                    const input = document.getElementById(
                      "photo-alt-" + photos.findIndex((item) => !item.alt.trim()),
                    );
                    input?.focus({ preventScroll: true });
                    input?.scrollIntoView({ block: "center" });
                  }}
                >
                  Edit alt text
                </button>
              )}
            </p>
          )}
          <p className="text-xs leading-relaxed text-muted-fg">
            The ZIP keeps photos in a separate folder. The TSX file embeds them. Both use Embla
            Carousel and Tailwind CSS.
          </p>
          <CodeBlock code={sourceById.get("embla")!.install!} />
        </section>
      </div>
    </div>
  );
}
