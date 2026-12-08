import React from "react";
import { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SettingsGuideChipProps {
  icon: LucideIcon;
  label: string;
  onActionClicked: () => void;
}

// a subdued next-step link that sits below a settings section rather than in the
// primary action area, so it never competes with Save
const SettingsGuideChip: React.FC<SettingsGuideChipProps> = ({
  icon: Icon,
  label,
  onActionClicked,
}) => (
  <Button
    variant="utility"
    size="sm"
    className="guide-action h-8 shrink-0 rounded-full px-3 text-xs dark:border-info/70 dark:bg-info/10 dark:text-info-strong dark:hover:border-info dark:hover:bg-info/15"
    onClick={onActionClicked}
  >
    <Icon className="!size-3" />
    {label}
  </Button>
);

export default SettingsGuideChip;
