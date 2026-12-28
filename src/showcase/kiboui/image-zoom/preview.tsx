import { ImageZoom } from "./index";
import { PhotoButton } from "@/components/local-photo";
import { useLocalPhoto } from "@/lib/use-local-photo";
import { Button } from "@/components/ui/button";

export default function Preview() {
  const picker = useLocalPhoto();
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <ImageZoom key={picker.photo?.src} className="max-w-full">
        <img
          alt={picker.photo ? "Local image" : "UI Vault component catalog"}
          className="h-auto max-h-[max(9rem,54dvh)] w-auto max-w-full rounded-lg border border-border object-contain"
          src={picker.photo?.src ?? import.meta.env.BASE_URL + "demo-samples/catalog-desktop.webp"}
        />
      </ImageZoom>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <PhotoButton picker={picker} label="Open image" />
        {picker.photo && (
          <Button variant="outline" type="button" onClick={picker.clear}>
            Reset
          </Button>
        )}
      </div>
      {picker.error ? (
        <p role="alert" className="text-xs text-warning-text">
          {picker.error}
        </p>
      ) : (
        <p className="text-center text-xs text-muted-fg">
          Select the image to zoom. Press Escape to return.
        </p>
      )}
    </div>
  );
}
