// UI Vault example · react-dropzone 20.1.1 (MIT) · 2026-12-28
// https://github.com/react-dropzone/react-dropzone
"use client";
import { useState } from "react";
import { useDropzone } from "react-dropzone";

function size(value: number) {
  return value < 1024
    ? value + " B"
    : value < 1048576
      ? (value / 1024).toFixed(1) + " KB"
      : (value / 1048576).toFixed(1) + " MB";
}

export default function Attachments() {
  const [files, setFiles] = useState<File[]>([]);
  const [message, setMessage] = useState("");
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { "application/pdf": [".pdf"], "text/plain": [".txt"], "text/csv": [".csv"] },
    maxSize: 5 * 1024 * 1024,
    minSize: 1,
    onDrop(accepted, rejected) {
      const next = files.slice();
      const errors = new Set<string>();
      for (const { errors: issues } of rejected) {
        for (const issue of issues)
          errors.add(
            issue.code === "file-too-large"
              ? "File over 5 MB."
              : issue.code === "file-too-small"
                ? "Empty file."
                : "Unsupported file type.",
          );
      }
      for (const file of accepted) {
        if (
          next.some(
            (other) =>
              other.name === file.name &&
              other.size === file.size &&
              other.lastModified === file.lastModified,
          )
        )
          errors.add("Duplicate skipped.");
        else if (next.length === 5) errors.add("The limit is five files.");
        else next.push(file);
      }
      setFiles(next);
      setMessage([...errors].join(" "));
    },
    onError() {
      setMessage("Couldn’t read these files. Try choosing them again.");
    },
  });
  return (
    <section className="w-full max-w-lg space-y-4 rounded-2xl border border-zinc-200 bg-white p-4 text-sm text-zinc-900 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">Attachments</h2>
        <span role="status" className="text-xs tabular-nums text-zinc-600 dark:text-zinc-300">
          {files.length} of 5 · {size(files.reduce((sum, f) => sum + f.size, 0))}
        </span>
      </header>
      <div
        {...getRootProps({ role: "button", "aria-label": "Choose attachments" })}
        data-active={isDragActive}
        className="grid min-h-32 cursor-pointer place-content-center justify-items-center gap-2 rounded-xl border-2 border-dashed border-zinc-300 bg-zinc-50 px-3 py-5 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500 data-[active=true]:border-teal-600 data-[active=true]:bg-teal-100 dark:border-zinc-600 dark:bg-zinc-800 dark:data-[active=true]:bg-teal-950"
      >
        <input {...getInputProps()} />
        <svg
          aria-hidden="true"
          viewBox="0 0 36 36"
          width="36"
          height="36"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-teal-700 dark:text-teal-300"
        >
          <path
            d="M4 27V10a3 3 0 0 1 3-3h7l4 4h11a3 3 0 0 1 3 3v13a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3Z"
            fill="currentColor"
            fillOpacity=".1"
          />
          <path d="M18 25V15m-4 4 4-4 4 4" />
        </svg>
        <span className="font-medium">
          {isDragActive ? "Drop to add files" : "Drop files or choose from device"}
        </span>
        <span className="text-xs text-zinc-600 dark:text-zinc-300">
          PDF, TXT or CSV · 5 MB each
        </span>
      </div>
      {message && (
        <p role="alert" className="text-xs text-amber-800 dark:text-amber-300">
          {message}
        </p>
      )}
      {files.length > 0 && (
        <ul className="max-h-52 divide-y divide-zinc-200 overflow-y-auto overscroll-contain dark:divide-zinc-700">
          {files.map((file) => (
            <li
              key={JSON.stringify([file.name, file.size, file.lastModified])}
              className="flex items-center gap-3 py-2"
            >
              <div className="grid min-w-0 flex-1 gap-0.5">
                <span className="text-[13px] font-medium [overflow-wrap:anywhere]">
                  {file.name}
                </span>
                <span className="text-xs text-zinc-600 dark:text-zinc-300">{size(file.size)}</span>
              </div>
              <button
                type="button"
                aria-label={"Remove " + file.name}
                className="min-h-9 cursor-pointer rounded-lg border border-zinc-200 px-3 text-xs font-medium disabled:cursor-default disabled:opacity-50 dark:border-zinc-600"
                onClick={() => {
                  setFiles(files.filter((f) => f !== file));
                  setMessage("");
                }}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="text-xs text-zinc-600 dark:text-zinc-300">Files stay on this device.</p>
    </section>
  );
}
