import "@/amicro-lab.css";
import type { ComponentProps } from "react";
import { amicroProject } from "@/lib/amicro-project";
import { AmicroStatus } from "./amicro-status";

type Indicator = ComponentProps<typeof AmicroStatus>["indicator"];
const effects = import.meta.glob<Record<string, Indicator>>("../showcase/amicro/*/loader.tsx");

export async function simulation(id: string) {
  const load = effects["../showcase/amicro/" + id.slice("amicro-".length) + "/loader.tsx"];
  if (!load) throw Error("Missing loader");
  const [effect, source] = await Promise.all([load(), amicroProject(id, "lab")]);
  const [Indicator] = Object.values(effect);
  return {
    id,
    source,
    view: (
      <div className="amicro-simulation w-full min-w-0">
        <AmicroStatus
          indicator={Indicator}
          label=""
          scale={100}
          skeleton={id === "amicro-skeleton"}
          wide={id === "amicro-wave-physics-loader"}
        />
      </div>
    ),
  };
}
