import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";
import { BracketsCurly } from "@phosphor-icons/react";
import { BrandLogo } from "@/components/BrandLogo";
import { GitHubIcon, NpmIcon } from "@/components/icons/BrandIcons";
import pkg from "../../../package.json";

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: (
        <span className="inline-flex items-center gap-2 font-display font-semibold tracking-tight text-fd-foreground">
          <BrandLogo className="h-3.5 w-auto text-fd-primary" />
          <span className="truncate">@amansanoj/brand</span>
          <span className="text-[11px] font-normal tabular-nums text-fd-muted-foreground">
            {pkg.version}
          </span>
        </span>
      ),
      url: "/brand/",
    },
    links: [
      {
        type: "icon",
        label: "GitHub",
        text: "GitHub",
        icon: <GitHubIcon size={16} />,
        url: "https://github.com/amansanoj/brand",
        external: true,
      },
      {
        type: "icon",
        label: "npm package",
        text: "npm",
        icon: <NpmIcon size={16} />,
        url: "https://www.npmjs.com/package/@amansanoj/brand",
        external: true,
      },
      {
        type: "icon",
        label: "tokens.json",
        text: "tokens.json",
        icon: <BracketsCurly size={16} weight="regular" />,
        url: "/brand/tokens.json",
        external: true,
      },
    ],
  };
}
