import { useEffect, useState } from "react";
import { Download, QrCode } from "lucide-react";
import { compactPicks } from "@/lib/packed-picks";
import { phoneTargets } from "@/lib/phone-link";
import { Modal } from "./modal";
import { CopyButton } from "./copy-button";

function Code({ href }: { href: string }) {
  const [image, setImage] = useState<string>();
  const [link, setLink] = useState(href);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    import("qrcode").then(
      async ({ default: qr }) => {
        try {
          const target = await compactPicks(href).catch(() => href);
          const url = await qr.toDataURL(target, {
            errorCorrectionLevel: "M",
            margin: 4,
            scale: 8,
          });
          if (active) {
            setImage(url);
            setLink(target);
          }
        } catch {
          if (active) setError("Couldn’t encode this link. Try fewer items or copy the link.");
        }
      },
      () => {
        if (active) setError("Couldn’t load the QR generator. Copy the link or try again.");
      },
    );
    return () => {
      active = false;
    };
  }, [href]);
  return (
    <>
      {error ? (
        <p role="alert" className="text-sm text-warning-text">
          {error}
        </p>
      ) : (
        <div className="mx-auto grid aspect-square w-full max-w-72 place-items-center overflow-hidden rounded-xl bg-white text-zinc-900">
          {image ? (
            <img
              alt="QR code for the link below"
              src={image}
              className="size-full [image-rendering:pixelated]"
            />
          ) : (
            <span role="status">Making QR code…</span>
          )}
        </div>
      )}
      <input
        readOnly
        className="h-10 w-full min-w-0 rounded-lg border border-border bg-bg px-3 text-sm"
        aria-label="Phone link"
        value={link}
        onFocus={(e) => e.target.select()}
      />
      <div className="flex flex-wrap justify-center gap-2">
        <CopyButton key={link} text={link} label="Copy link" showLabel />
        {image && (
          <a download="ui-vault-qr.png" href={image} className="vault-control">
            <Download size={15} />
            Save PNG
          </a>
        )}
      </div>
    </>
  );
}

function PhoneDialog({ url, onClose }: { url: string; onClose: () => void }) {
  const { original, published } = phoneTargets(
    url,
    new URL(import.meta.env.BASE_URL, window.location.origin),
  );
  const [usePublished, setPublished] = useState(false);
  const href = usePublished && published ? published : original;
  return (
    <Modal title="Open on a phone" className="w-[min(92vw,25rem)]" onClose={onClose}>
      <div className="space-y-3">
        <p className="text-sm text-muted-fg">
          Scan with your camera. This code is generated in your browser.
        </p>
        {published && (
          <div className="space-y-1 rounded-lg border border-border bg-bg p-3 text-sm">
            <label className="flex min-h-8 cursor-pointer items-center gap-2 font-medium">
              <input
                type="checkbox"
                className="size-4 accent-accent-solid"
                checked={usePublished}
                onChange={(e) => setPublished(e.target.checked)}
              />
              Use GitHub Pages
            </label>
            <p className="text-xs leading-relaxed text-muted-fg">
              {usePublished
                ? "This opens the published version. Local changes may differ."
                : "This local address works only on this computer. Choose GitHub Pages for another device."}
            </p>
          </div>
        )}
        <Code key={href} href={href} />
      </div>
    </Modal>
  );
}

export function PhoneLink({ url, className = "" }: { url: string; className?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className={"vault-icon " + className}
        aria-haspopup="dialog"
        aria-label="Open on a phone"
        title="Open on a phone"
        onClick={() => setOpen(true)}
      >
        <QrCode size={17} />
      </button>
      {open && <PhoneDialog url={url} onClose={() => setOpen(false)} />}
    </>
  );
}
