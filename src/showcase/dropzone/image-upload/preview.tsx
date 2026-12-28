// UI Vault example · react-dropzone 20.1.1 (MIT) · 2026-12-28
// https://github.com/react-dropzone/react-dropzone
"use client";
import { useEffect, useState, useRef } from "react";
import { useDropzone } from "react-dropzone";

function ImageDetails({ file, remove }: { file: File; remove: () => void }) {
  const [src, setSrc] = useState("");
  const [size, setSize] = useState<[number, number]>();
  const [failed, setFailed] = useState(false);
  const [alt, setAlt] = useState("");
  const tag = useRef<HTMLTextAreaElement>(null);
  const [copy, setCopy] = useState("");
  async function copyTag() {
    const field = tag.current;
    if (!field) return;
    try {
      await navigator.clipboard.writeText(field.value);
      setCopy("Copied");
    } catch {
      field.select();
      setCopy("Copy the selected tag");
    }
  }
  useEffect(() => {
    const url = URL.createObjectURL(file);
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="min-w-0 text-[13px] font-medium [overflow-wrap:anywhere]">
          {file.name}
        </span>
        <button
          className="min-h-9 cursor-pointer rounded-lg border border-zinc-200 px-3 text-xs font-medium disabled:cursor-default disabled:opacity-50 dark:border-zinc-600"
          type="button"
          onClick={remove}
        >
          Remove
        </button>
      </div>
      {failed ? (
        <p role="alert">This image can’t be displayed. Try another file.</p>
      ) : (
        <>
          {src && (
            <img
              src={src}
              alt={alt}
              className="h-36 w-full rounded-xl bg-zinc-100 object-contain dark:bg-zinc-800"
              onError={() => setFailed(true)}
              onLoad={(e) => setSize([e.currentTarget.naturalWidth, e.currentTarget.naturalHeight])}
            />
          )}
          {size && (
            <>
              <p
                role="status"
                className="text-xs font-medium tabular-nums text-teal-800 dark:text-teal-200"
              >
                {size[0]} × {size[1]} px · {Math.ceil(file.size / 1024)} KB
              </p>
              <label className="grid gap-1 text-xs font-medium">
                Alt text
                <input
                  className="h-10 min-w-0 rounded-lg border border-zinc-300 bg-transparent px-3 text-base font-normal dark:border-zinc-600"
                  value={alt}
                  placeholder="Leave blank for decorative images"
                  onChange={(e) => {
                    setCopy("");
                    setAlt(e.target.value);
                  }}
                />
              </label>
              <label className="grid gap-1 text-xs font-medium">
                React image tag · place the image beside your page
                <textarea
                  ref={tag}
                  className="w-full resize-y rounded-lg bg-zinc-950 p-3 font-mono text-xs leading-relaxed text-teal-100"
                  rows={3}
                  readOnly
                  onFocus={(e) => e.target.select()}
                  value={
                    '<img src="./' +
                    encodeURIComponent(file.name) +
                    '" width={' +
                    size[0] +
                    "} height={" +
                    size[1] +
                    "} alt={" +
                    JSON.stringify(alt) +
                    "} />"
                  }
                />
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  className="min-h-9 cursor-pointer rounded-lg border border-zinc-200 px-3 text-xs font-medium disabled:cursor-default disabled:opacity-50 dark:border-zinc-600"
                  onClick={copyTag}
                >
                  Copy tag
                </button>
                <span role="status" className="text-xs">
                  {copy}
                </span>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}

export default function ImagePicker() {
  const [image, setImage] = useState<{ file: File; id: number }>();
  const [error, setError] = useState("");
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { "image/jpeg": [".jpg", ".jpeg"], "image/png": [".png"], "image/webp": [".webp"] },
    multiple: false,
    maxSize: 8 * 1024 * 1024,
    onDrop(files, rejected) {
      const file = files[0];
      if (
        !file ||
        rejected.length ||
        !["image/png", "image/jpeg", "image/webp"].includes(file.type)
      ) {
        setError("Choose one JPEG, PNG or WebP file up to 8 MB.");
        return;
      }
      setError("");
      setImage((previous) => ({ file, id: (previous?.id ?? 0) + 1 }));
    },
    onError() {
      setError("Couldn’t read this file. Try another image.");
    },
  });
  return (
    <section className="w-full max-w-lg space-y-4 rounded-2xl border border-zinc-200 bg-white p-4 text-sm text-zinc-900 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">Image details</h2>
        <span className="text-xs text-zinc-600 dark:text-zinc-300">Local preview</span>
      </header>
      <div
        {...getRootProps({ role: "button", "aria-label": "Choose image" })}
        data-active={isDragActive}
        className={
          image
            ? "grid min-h-10 cursor-pointer place-items-center rounded-lg border border-dashed border-zinc-400 text-xs font-medium data-[active=true]:border-teal-500"
            : "grid min-h-32 cursor-pointer place-content-center justify-items-center gap-2 rounded-xl border-2 border-dashed border-zinc-300 bg-zinc-50 px-3 py-5 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500 data-[active=true]:border-teal-600 data-[active=true]:bg-teal-100 dark:border-zinc-600 dark:bg-zinc-800 dark:data-[active=true]:bg-teal-950 "
        }
      >
        <input {...getInputProps()} />
        {!image && (
          <svg
            aria-hidden="true"
            width="36"
            height="36"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-teal-700 dark:text-teal-300"
            viewBox="0 0 36 36"
          >
            <rect x="3" y="5" width="30" height="26" rx="5" fill="currentColor" fillOpacity=".1" />
            <circle cx="12" cy="13" r="3" />
            <path d="M4 27l9-7 5 4 7-9 8 9" />
          </svg>
        )}
        <span className="font-medium">
          {isDragActive
            ? "Drop the image"
            : image
              ? "Replace image"
              : "Choose, drop or paste an image"}
        </span>
        {!image && (
          <span className="text-xs text-zinc-600 dark:text-zinc-300">
            JPEG, PNG or WebP · 8 MB max
          </span>
        )}
      </div>
      {error && (
        <p role="alert" className="text-xs text-amber-800 dark:text-amber-300">
          {error}
        </p>
      )}
      {image && (
        <ImageDetails
          key={image.id}
          file={image.file}
          remove={() => {
            setImage(undefined);
            setError("");
          }}
        />
      )}
    </section>
  );
}
