import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";
import { BrandLogo } from "@/components/BrandLogo";

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: (
        <span className="inline-flex items-center gap-2 font-display font-semibold tracking-tight text-fd-foreground">
          <BrandLogo className="h-3.5 w-auto text-fd-primary" />
          <span className="truncate">@amansanoj/brand</span>
          <span className="rounded border border-fd-border px-1.5 py-0.5 font-mono text-[10px] font-medium text-fd-muted-foreground">
            v4.0.0
          </span>
        </span>
      ),
      url: "/brand/",
    },
    githubUrl: "https://github.com/amansanoj/brand",
    links: [
      {
        text: "npm",
        url: "https://www.npmjs.com/package/@amansanoj/brand",
        external: true,
      },
      {
        text: "tokens.json",
        url: "/brand/tokens.json",
        external: true,
      },
    ],
  };
}
