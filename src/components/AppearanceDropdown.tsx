import { useId } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAppearance } from "@/lib/appearance";
import { t } from "@/lib/translations";

const preferences = ["system", "light", "dark"] as const;
const preferenceIcons = {
  system: Monitor,
  light: Sun,
  dark: Moon,
};

export default function AppearanceDropdown({ dir }: { dir?: "ltr" | "rtl" }) {
  const { preference, setPreference } = useAppearance();
  const labelId = useId();
  const labels = {
    system: t("appearance.system"),
    light: t("appearance.light"),
    dark: t("appearance.dark"),
  };
  const Icon = preferenceIcons[preference];

  return (
    <DropdownMenu dir={dir}>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="utility"
          size="icon"
          className="cursor-pointer rounded-full"
          aria-label={t("appearance.trigger_label", { preference: labels[preference] })}
        >
          <Icon aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        aria-labelledby={labelId}
        collisionPadding={8}
        className="max-w-(--radix-dropdown-menu-content-available-width) rounded-xl border-border px-2 py-2 shadow-2xl"
      >
        <DropdownMenuLabel id={labelId}>{t("appearance.title")}</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={preference}>
          {preferences.map((option) => (
            <DropdownMenuRadioItem
              key={option}
              value={option}
              onSelect={() => setPreference(option)}
              className="cursor-pointer rounded-lg py-2"
            >
              {labels[option]}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
