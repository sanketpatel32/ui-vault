import { useState } from "react";
import SpeedDial from "./speed-dial";
import { Primary } from "./speed-dial.stories";
export default function Preview() {
  const [choice, setChoice] = useState("");
  const actions = Primary.args!.actionButtons!.map((action) => ({
    ...action,
    action: () => setChoice(action.label),
  }));
  return (
    <div className="w-full max-w-[16.125rem] space-y-4">
      <SpeedDial
        direction="right"
        triggerLabel="Document actions"
        className="max-[300px]:[&_ul]:gap-1 max-[275px]:[&_button]:size-9"
        actionButtons={actions}
      />
      <p role="status" className="text-xs text-muted-fg">
        {choice ? choice + " selected in this demo." : "Open the menu to try an action."}
      </p>
    </div>
  );
}
