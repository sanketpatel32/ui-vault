import { RippleEffect } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-ripple-effect" indicator={RippleEffect} />;
}
