import React from "react";
import AnthropicLogo from "@/assets/svg/anthropic-white.svg";
import OpenAILogo from "@/assets/svg/openai-white.svg";
import GoogleAILogo from "@/assets/svg/googleai-white.svg";
import PerplexityLogo from "@/assets/svg/perplexity-white.svg";
import RapidAPILogo from "@/assets/svg/rapidapi-white.svg";
import CoinMarketCapLogo from "@/assets/svg/coinmarketcap-white.svg";
import TwelveDataLogo from "@/assets/svg/twelve-data-white.svg";
import ReplicateLogo from "@/assets/svg/replicate-white.svg";
import XLogo from "@/assets/svg/x-logo-white.svg";
import XAILogo from "@/assets/svg/x-ai-logo-white.svg";
import InternalLogo from "@/assets/logo-monochrome-vector.svg";
import PlatformIcon from "@/components/PlatformIcon";
import { Platform } from "@/lib/platform";
import { cn } from "@/lib/utils";

interface ProviderIconProps {
  providerId: string;
  className?: string;
  alt?: string;
}

const ProviderIcon: React.FC<ProviderIconProps> = ({ 
  providerId, 
  className = "w-4 h-4",
  alt = "Provider logo"
}) => {
  const getAIProviderLogo = (id: string): string | null => {
    const logoMap: { [key: string]: string } = {
      anthropic: AnthropicLogo,
      "open-ai": OpenAILogo,
      "google-ai": GoogleAILogo,
      perplexity: PerplexityLogo,
      "rapid-api": RapidAPILogo,
      "coinmarketcap-api": CoinMarketCapLogo,
      "twelve-data": TwelveDataLogo,
      replicate: ReplicateLogo,
      x: XLogo,
      x_ai: XAILogo,
      internal: InternalLogo,
    };
    return logoMap[id] || null;
  };

  if (providerId === "meta") {
    return (
      <PlatformIcon
        platform={Platform.WHATSAPP}
        className={className}
      />
    );
  }

  // First try AI provider logos
  const logoPath = getAIProviderLogo(providerId);
  if (logoPath) {
    return (
      <span className={cn("inline-flex items-center justify-center", className)}>
        <img src={logoPath} alt={alt} className="size-full object-contain invert dark:invert-0" />
      </span>
    );
  }

  // If not found, use platform icon
  const platform = Platform.fromString(providerId);
  return <PlatformIcon platform={platform} className={className} />;
};

export default ProviderIcon;
