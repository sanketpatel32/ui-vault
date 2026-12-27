import { useState } from "react";
import { BookOpen, Copy, Download, Link2, MoreHorizontal, Trash2 } from "lucide-react";
import {
  Menu,
  MenuCheckboxItem,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuPopup,
  MenuSeparator,
  MenuShortcut,
  MenuTrigger,
} from "./menu";

const triggerClass =
  "inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-border bg-panel text-fg transition-colors hover:bg-accent-soft";

export default function Preview() {
  const [bookmarked, setBookmarked] = useState(true);

  return (
    <div className="w-full">
      <div className="flex min-h-48 items-center justify-center p-6">
        <Menu>
          <MenuTrigger className={triggerClass} aria-label="Open menu">
            <MoreHorizontal className="size-4" />
          </MenuTrigger>
          <MenuPopup align="end">
            <MenuGroup>
              <MenuGroupLabel>Component</MenuGroupLabel>
              <MenuItem>
                <Copy />
                Copy install command
                <MenuShortcut>⌘C</MenuShortcut>
              </MenuItem>
              <MenuItem>
                <Link2 />
                Copy registry URL
              </MenuItem>
              <MenuItem>
                <Download />
                Download files
                <MenuShortcut>⌘D</MenuShortcut>
              </MenuItem>
            </MenuGroup>
            <MenuSeparator />
            <MenuCheckboxItem
              checked={bookmarked}
              onCheckedChange={(checked) => setBookmarked(Boolean(checked))}
            >
              Bookmarked
            </MenuCheckboxItem>
            <MenuItem>
              <BookOpen />
              View docs
              <MenuShortcut>⌘⇧O</MenuShortcut>
            </MenuItem>
            <MenuSeparator />
            <MenuItem variant="destructive">
              <Trash2 />
              Remove from project
            </MenuItem>
          </MenuPopup>
        </Menu>
      </div>
    </div>
  );
}
