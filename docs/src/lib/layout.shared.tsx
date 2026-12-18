import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";
import { Braces, Package } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: (
        <span className="inline-flex items-center gap-2 font-display font-semibold tracking-tight text-fd-foreground">
          <BrandLogo className="h-3.5 w-auto text-fd-primary" />
          <span className="truncate">@amansanoj/brand</span>
          <span className="font-mono text-[11px] font-normal text-fd-muted-foreground">
            4.0
          </span>
        </span>
      ),
      url: "/brand/",
    },
    githubUrl: "https://github.com/amansanoj/brand",
    links: [
      {
        type: "icon",
        label: "npm package",
        text: "npm",
        icon: <Package className="size-4" strokeWidth={1.75} />,
        url: "https://www.npmjs.com/package/@amansanoj/brand",
        external: true,
      },
      {
        type: "icon",
        label: "tokens.json",
        text: "tokens.json",
        icon: <Braces className="size-4" strokeWidth={1.75} />,
        url: "/brand/tokens.json",
        external: true,
      },
    ],
  };
}
