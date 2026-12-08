import { type PropsWithChildren, useLayoutEffect } from "react";
import { ThemeProvider, useTheme } from "next-themes";
import { APPEARANCE_STORAGE_KEY, useAppearance } from "@/lib/appearance";

const themeClasses = Object.assign(Object.create(null), {
  light: "light",
  dark: "dark",
}) as Record<string, string>;

function AppearanceChrome() {
  const { theme, setTheme } = useTheme();
  const { preference, resolvedTheme } = useAppearance();

  useLayoutEffect(() => {
    if (theme !== preference) setTheme(preference);
  }, [theme, preference, setTheme]);

  useLayoutEffect(() => {
    if (!resolvedTheme) return;
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    const color = getComputedStyle(document.documentElement)
      .getPropertyValue(`--appearance-${resolvedTheme}-canvas`).trim();
    if (meta) meta.content = color;
  }, [resolvedTheme]);

  return null;
}

export default function AppearanceProvider({ children }: PropsWithChildren) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      disableTransitionOnChange
      storageKey={APPEARANCE_STORAGE_KEY}
      value={themeClasses}
    >
      <AppearanceChrome />
      {children}
    </ThemeProvider>
  );
}
