import { useState } from "react";
import SplitReveal from "./split-reveal";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

const pictures = ["ridgeline", "balloon", "flight"].map(
  (name) => import.meta.env.BASE_URL + "demo-samples/" + name + ".svg",
);

export default function Preview() {
  const [take, setTake] = useState(0);
  return (
    <>
      <div className="relative w-full max-w-lg overflow-hidden rounded-2xl">
        <img
          src={pictures[take % pictures.length]}
          alt={["Mountain lake at sunset", "Hot air balloon", "Airplane"][take % pictures.length]}
          className="aspect-video w-full object-cover"
        />
        <Button
          type="button"
          variant="secondary"
          className="absolute bottom-3 right-3 shadow"
          onClick={() => setTake((n) => n + 1)}
        >
          <RotateCcw />
          Replay reveal
        </Button>
      </div>
      <SplitReveal key={take} backgroundColor="#18181b" foregroundColor="#fafafa" lockScroll>
        <SplitReveal.Images urls={pictures} />
        <SplitReveal.Overlay>
          <SplitReveal.Shutter side="top" />
          <SplitReveal.Shutter side="bottom" />
          <SplitReveal.Progress />
        </SplitReveal.Overlay>
      </SplitReveal>
    </>
  );
}
