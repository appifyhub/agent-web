import React from "react";
import { Button } from "@/components/ui/button";
import { ChevronDownIcon, CheckIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Language, INTERFACE_LANGUAGES } from "@/lib/languages";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface LanguageDropdownProps {
  selectedLanguage: Language;
  onLangChange?: (lang: string) => void;
  className?: string;
  trigger?: React.ReactNode;
}

export const LanguageItemContent: React.FC<{ lang: Language }> = ({ lang }) => (
  <span className="inline-flex items-center gap-2">
    {lang.flagEmoji}
    <span className="font-semibold">{lang.localizedName}</span>
    <span className="ms-2 text-xs text-muted-foreground">
      ({lang.defaultName})
    </span>
  </span>
);

const LanguageDropdown: React.FC<LanguageDropdownProps> = ({
  selectedLanguage,
  onLangChange = () => {},
  className,
  trigger,
}) => {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {trigger ?? (
          <Button
            variant="utility"
            size="icon"
            aria-label={`${selectedLanguage.localizedName} (${selectedLanguage.defaultName})`}
            className={cn(
              "w-auto cursor-pointer rounded-full px-3 text-base",
              className,
            )}
          >
            {selectedLanguage.flagEmoji}
            <ChevronDownIcon className="h-4 w-4 ml-1" />
          </Button>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="rounded-xl border-border bg-popover px-2 py-2 shadow-2xl"
      >
        {INTERFACE_LANGUAGES.map((lang: Language) => (
          <DropdownMenuItem
            key={lang.isoCode}
            onClick={() => onLangChange?.(lang.isoCode)}
            className={cn(
              "cursor-pointer rounded-lg px-3 py-2.5 text-foreground",
              lang.isoCode === selectedLanguage.isoCode ? "bg-accent data-[disabled]:opacity-100" : "",
            )}
            disabled={lang.isoCode === selectedLanguage.isoCode}
          >
            <LanguageItemContent lang={lang} />
            {lang.isoCode === selectedLanguage.isoCode && (
              <CheckIcon className="ms-2 h-4 w-4 text-primary" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default LanguageDropdown;
