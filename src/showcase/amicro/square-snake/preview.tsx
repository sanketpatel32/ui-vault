import { SquareSnake } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-square-snake" indicator={SquareSnake} />;
}
