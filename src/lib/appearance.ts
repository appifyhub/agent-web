import { useTheme } from "next-themes";

export const APPEARANCE_STORAGE_KEY = "agent-web.appearance";

export type AppearancePreference = "system" | "light" | "dark";

type AppearanceState = {
  preference: AppearancePreference;
  setPreference: (preference: AppearancePreference) => void;
  resolvedTheme: "light" | "dark" | undefined;
};

export function useAppearance(): AppearanceState {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const preference: AppearancePreference =
    theme === "light" || theme === "dark" ? theme : "system";

  return {
    preference,
    setPreference: setTheme,
    resolvedTheme:
      resolvedTheme === "light" || resolvedTheme === "dark" ? resolvedTheme : undefined,
  };
}
