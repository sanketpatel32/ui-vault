// Its Hover · Apache-2.0 · 2026-12-27 · https://itshover.com/icons/accessibility-icon
import Icon from "../_icons/accessibility";
import { IconEditor } from "@/components/icon-editor";
import { forwardRef } from "react";
import type { AnimatedIconHandle, AnimatedIconProps } from "../_icons/types";

// This registry file requires its animation props even though it supplies defaults.
const Example = forwardRef<AnimatedIconHandle, AnimatedIconProps>((props, ref) => (
  <Icon
    {...props}
    ref={ref}
    rotateFrom={0}
    rotateTo={360}
    duration={1}
    ease="easeInOut"
    personDuration={0.6}
    personEase="easeInOut"
    exitDuration={0.3}
  />
));

export default function Preview() {
  return <IconEditor icon={Example} slug="accessibility" />;
}
