import React, { useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import BaseSettingsPage from "@/pages/BaseSettingsPage";
import { toast } from "sonner";
import { ApiError } from "@/lib/api-error";
import { PageError, buildSponsoredBlockerError } from "@/lib/utils";
import { t } from "@/lib/translations";
import AdvancedToolsPanel from "@/components/AdvancedToolsPanel";
import WarningBanner from "@/components/WarningBanner";
import {
  Wallet,
  Sparkles,
  Scale,
  Settings,
  Undo2,
  Key,
  ShoppingCart,
  Lightbulb,
  UserRound,
} from "lucide-react";
import {
  saveUserSettings,
  UserSettings,
  buildChangedPayload,
  areSettingsChanged,
  type UserSettingsPayload,
} from "@/services/user-settings-service";
import { trackSettingSaved } from "@/lib/analytics";
import {
  trackUserSettingsFailed,
  trackUserSettingsSaved,
} from "@/lib/analytics-settings";
import { useUserSettings } from "@/hooks/useUserSettings";
import { useExternalTools } from "@/hooks/useExternalTools";
import { ToolType } from "@/services/external-tools-service";
import { usePageSession } from "@/hooks/usePageSession";
import { useNavigation } from "@/hooks/useNavigation";
import {
  ToolPreset,
  computePresetChoices,
  detectCurrentPreset,
} from "@/lib/tool-presets";
import CardSelector from "@/components/CardSelector";
import SettingsSection from "@/components/settings/SettingsSection";
import SettingsGuideChip from "@/components/settings/SettingsGuideChip";

const IntelligenceSettingsPage: React.FC = () => {
  const { user_id, lang_iso_code } = useParams<{
    lang_iso_code: string;
    user_id: string;
  }>();

  const { error, accessToken, isLoadingState, setError, setIsLoadingState } =
    usePageSession();

  const { navigateToAccess, navigateToPurchases, navigateToProfile } =
    useNavigation();

  const { userSettings: remoteSettings, updateSettingsCache } = useUserSettings(
    user_id,
    accessToken?.raw,
  );

  const {
    externalTools: externalToolsData,
    isLoading: isExternalToolsLoading,
    refreshExternalTools,
  } = useExternalTools(user_id, accessToken?.raw);

  const [userSettings, setUserSettings] = useState<UserSettings | null>(null);
  const [openAccordionSection, setOpenAccordionSection] = useState<string>("");
  const [selectedPreset, setSelectedPreset] = useState<ToolPreset | null>(null);
  const [isWarningDismissed, setIsWarningDismissed] = useState(false);
  const customSectionRef = useRef<HTMLDivElement>(null);
  const hasScrolledToCustom = useRef(false);

  if (remoteSettings && !userSettings) {
    setUserSettings(remoteSettings);
  }

  // Check sponsorship and set blocker error if sponsored
  useEffect(() => {
    if (remoteSettings?.is_sponsored && !error?.isBlocker) {
      setError(buildSponsoredBlockerError(lang_iso_code!, user_id!));
    }
  }, [remoteSettings, lang_iso_code, user_id, error, setError]);

  // scroll the customization section into view once it has expanded, both when
  // the user picks custom and when the loaded settings already are custom. the
  // delay lets the reveal transition play instead of being cut short by the jump
  useEffect(() => {
    if (selectedPreset !== "custom" || hasScrolledToCustom.current) return;
    const section = customSectionRef.current;
    if (!section) return;
    hasScrolledToCustom.current = true;
    const timer = setTimeout(() => {
      const headerOffset = 96;
      const top =
        section.getBoundingClientRect().top + window.scrollY - headerOffset;
      window.scrollTo({ top, behavior: "smooth" });
    }, 180);
    return () => clearTimeout(timer);
  }, [selectedPreset]);

  const hasSettingsChanged = !!(
    userSettings &&
    remoteSettings &&
    areSettingsChanged(userSettings, remoteSettings)
  );

  const presets = externalToolsData?.presets;

  if (remoteSettings && presets && selectedPreset === null) {
    setSelectedPreset(detectCurrentPreset(remoteSettings, presets));
  }
  const remotePreset = useMemo(() => {
    if (!remoteSettings || !presets) return null;
    return detectCurrentPreset(remoteSettings, presets);
  }, [remoteSettings, presets]);

  const handleSave = async () => {
    if (!userSettings || !remoteSettings || !user_id || !accessToken || !externalToolsData) return;

    // Save current scroll position
    const scrollPosition = window.scrollY;

    setIsLoadingState(true);
    setError(null);
    let payload: UserSettingsPayload = {};
    try {
      const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;

      // Only send fields that have actually changed (smart diffing)
      payload = buildChangedPayload(userSettings, remoteSettings);

      await saveUserSettings({
        apiBaseUrl,
        user_id,
        rawToken: accessToken.raw,
        payload,
      });
      trackUserSettingsSaved("intelligence", payload);
      const savedPreset = detectCurrentPreset(userSettings, externalToolsData.presets);
      if (savedPreset) {
        trackSettingSaved({
          area: "intelligence",
          settingId: "preset",
          optionId: savedPreset,
        });
      }

      // Refetch external tools data to get updated is_configured status
      await refreshExternalTools();

      updateSettingsCache(userSettings!);
      setSelectedPreset(detectCurrentPreset(userSettings, externalToolsData.presets));
      toast(t("saved"));

      // Restore scroll position after state updates
      requestAnimationFrame(() => {
        window.scrollTo(0, scrollPosition);
      });
    } catch (saveError) {
      console.error("Error saving settings!", saveError);
      trackUserSettingsFailed("intelligence", payload, saveError);
      setError(
        saveError instanceof ApiError
          ? PageError.fromApiError(saveError)
          : PageError.simple("errors.save_failed"),
      );
    } finally {
      setIsLoadingState(false);
    }
  };

  const handlePresetChange = (preset: string) => {
    const typedPreset = preset as ToolPreset;
    setSelectedPreset(typedPreset);
    if (typedPreset !== "custom") {
      // allow the reveal-and-scroll to run again next time custom is picked
      hasScrolledToCustom.current = false;
    }
    if (typedPreset === "custom" || !userSettings || !externalToolsData) return;
    const choices = computePresetChoices(typedPreset, externalToolsData.presets);
    const newSettings = { ...userSettings };
    for (const [toolType, toolId] of Object.entries(choices)) {
      const fieldName = `tool_choice_${toolType}` as keyof UserSettings;
      (newSettings as Record<string, unknown>)[fieldName] = toolId;
    }
    setUserSettings(newSettings);
  };

  const handleToolChoiceChange = (toolType: ToolType, toolId: string) => {
    if (!userSettings || !externalToolsData) return;
    const fieldName = `tool_choice_${toolType}` as keyof UserSettings;
    const newSettings = { ...userSettings, [fieldName]: toolId };
    setUserSettings(newSettings);
    setSelectedPreset(detectCurrentPreset(newSettings, externalToolsData.presets));
  };

  const handleRestoreSettings = () => {
    if (!remoteSettings || !externalToolsData) return;
    setUserSettings(remoteSettings);
    setSelectedPreset(detectCurrentPreset(remoteSettings, externalToolsData.presets));
  };

  const handleProviderNavigate = (providerId: string) => {
    if (lang_iso_code && user_id) {
      // Navigate to Access page with provider query parameter
      navigateToAccess(user_id, lang_iso_code);
      // Store provider ID in sessionStorage so Access page can scroll to it
      sessionStorage.setItem("scrollToProvider", providerId);
    }
  };

  const botName = import.meta.env.VITE_APP_NAME_SHORT;

  // Check if user has credits or API keys configured
  const hasCredits = (userSettings?.credit_balance ?? 0) > 0;
  const hasAnyApiKey = externalToolsData?.providers.some((p) => p.is_configured) ?? false;
  const showNoAccessWarning = !hasCredits && !hasAnyApiKey && !isWarningDismissed;

  return (
    <BaseSettingsPage
      page="intelligence"
      cardTitle={t("intelligence_card_title", { botName })}
      onActionClicked={handleSave}
      actionDisabled={!hasSettingsChanged}
      showCancelButton={hasSettingsChanged}
      onCancelClicked={handleRestoreSettings}
      cancelIcon={<Undo2 className="h-6 w-6" />}
      cancelTooltipText={t("restore")}
      isContentLoading={isLoadingState || isExternalToolsLoading}
      externalError={error}
      onExternalErrorDismiss={() => setError(null)}
      contentVariant="flow"
      followupContent={
        <SettingsGuideChip
          icon={UserRound}
          label={t("configure_profile")}
          onActionClicked={() => {
            if (user_id && lang_iso_code) {
              navigateToProfile(user_id, lang_iso_code);
            }
          }}
        />
      }
      topBanner={
        showNoAccessWarning ? (
          <WarningBanner
            message={t("intelligence_warnings.no_access_message")}
            icon={<Lightbulb className="h-5 w-5 text-info shrink-0" />}
            borderColor="border-info/70"
            onDismiss={() => setIsWarningDismissed(true)}
            secondaryLabel={t("configure_ai_providers")}
            secondaryOnClick={() => navigateToAccess(user_id!, lang_iso_code!)}
            secondaryIcon={<Key className="h-3.5 w-3.5 mb-0.5" />}
            primaryLabel={t("purchases.buy_credits")}
            primaryOnClick={() => navigateToPurchases(user_id!, lang_iso_code!)}
            primaryIcon={<ShoppingCart className="h-3.5 w-3.5 mb-0.5" />}
          />
        ) : undefined
      }
    >
      {externalToolsData ? (
        <div className="flex flex-col">
          <SettingsSection title={t("intelligence_preset_title")}>
            <CardSelector
              value={selectedPreset}
              remoteValue={remotePreset}
              onChange={handlePresetChange}
              disabled={!!error?.isBlocker}
              options={[
                { value: "lowest_price", icon: Wallet, title: t("intelligence_presets.lowest_price"), description: t("intelligence_presets.lowest_price_description") },
                { value: "highest_price", icon: Sparkles, title: t("intelligence_presets.highest_price"), description: t("intelligence_presets.highest_price_description") },
                { value: "agent_choice", icon: Scale, title: t("intelligence_presets.agent_choice"), description: t("intelligence_presets.agent_choice_description") },
                { value: "custom", icon: Settings, title: t("intelligence_presets.custom"), description: t("intelligence_presets.custom_description") },
              ]}
            />
          </SettingsSection>
          <div
            className="settings-reveal"
            data-expanded={selectedPreset === "custom"}
            // the content stays mounted so it can animate out, so `inert` is what
            // keeps a collapsed section out of the tab order and a11y tree
            inert={selectedPreset !== "custom"}
          >
            {/* the gap lives inside the animated region so a collapsed section
                leaves no leftover space above it */}
            <div ref={customSectionRef} className="pt-[1.25rem]">
              <SettingsSection
                title={t("detailed_tool_choices")}
                contentClassName="gap-5"
              >
                <AdvancedToolsPanel
                  tools={externalToolsData.tools}
                  providers={externalToolsData.providers}
                  userSettings={userSettings}
                  remoteSettings={remoteSettings}
                  onToolChoiceChange={handleToolChoiceChange}
                  disabled={!!error?.isBlocker}
                  onProviderNavigate={handleProviderNavigate}
                  hasCredits={hasCredits}
                  openSection={openAccordionSection}
                  onOpenSectionChange={setOpenAccordionSection}
                />
              </SettingsSection>
            </div>
          </div>
        </div>
      ) : !isLoadingState ? (
        <div className="flex flex-col items-center space-y-10 text-center mt-12">
          <Sparkles className="h-12 w-12 text-primary dark:text-accent-amber" />
          <p className="text-foreground/80 font-normal">
            {t("intelligence_warnings.no_settings")}
          </p>
        </div>
      ) : null}
    </BaseSettingsPage>
  );
};

export default IntelligenceSettingsPage;
