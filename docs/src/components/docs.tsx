import { type SerializedPageTree, useFumadocsLoader } from "fumadocs-core/source/client";
import type { TOCItemType } from "fumadocs-core/toc";
import { DocsLayout, useSpaciousLayout } from "fumadocs-ui/layouts/spacious";
import { ThemeSwitch } from "fumadocs-ui/layouts/shared/slots/theme-switch";
import {
  DocsDescription,
  DocsPage,
  DocsTitle,
  EditOnGitHub,
  MarkdownCopyButton,
  PageLastUpdate,
  ViewOptionsPopover,
} from "fumadocs-ui/layouts/spacious/page";
import { Provider, type ProviderProps } from "@/components/provider";
import { baseOptions } from "@/lib/layout.shared";

export interface DocsProps extends ProviderProps {
  tree: SerializedPageTree;
  title: string;
  description?: string;
  toc: TOCItemType[];
  markdownUrl: string;
  githubUrl: string;
  lastModified?: string;
}

function DirectHeaderActions() {
  const { menuItems } = useSpaciousLayout();
  const iconItems = menuItems.filter((item) => item.type === "icon");

  return (
    <div className="flex items-center gap-1 rounded-lg bg-fd-background">
      <div className="flex items-center gap-0.5 text-fd-muted-foreground max-sm:hidden">
        {iconItems.map((item, i) => (
          <a
            key={i}
            href={item.url}
            target={item.external ? "_blank" : undefined}
            rel={item.external ? "noreferrer noopener" : undefined}
            aria-label={item.label}
            className="inline-flex size-7.5 items-center justify-center rounded-md transition-colors duration-150 hover:bg-fd-accent hover:text-fd-accent-foreground focus-visible:outline-2 focus-visible:outline-fd-ring"
          >
            {item.icon}
          </a>
        ))}
      </div>
      <ThemeSwitch mode="light-dark-system" />
    </div>
  );
}

export function Docs({
  tree,
  title,
  description,
  toc,
  markdownUrl,
  githubUrl,
  lastModified,
  children,
  ...props
}: DocsProps) {
  const data = useFumadocsLoader({ tree });

  return (
    <Provider {...props}>
      <DocsLayout
        {...baseOptions()}
        tree={data.tree}
        slots={{ actions: DirectHeaderActions }}
      >
        <DocsPage toc={toc} tableOfContent={{ style: "clerk" }}>
          <DocsTitle>{title}</DocsTitle>
          {description && <DocsDescription>{description}</DocsDescription>}
          <div className="flex flex-wrap items-center gap-2 border-b border-fd-border pb-6 pt-1">
            <MarkdownCopyButton markdownUrl={markdownUrl} />
            <ViewOptionsPopover markdownUrl={markdownUrl} githubUrl={githubUrl} />
          </div>
          {children}
          <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-fd-border pt-6 text-xs text-fd-muted-foreground">
            <EditOnGitHub href={githubUrl} />
            {lastModified && <PageLastUpdate date={new Date(lastModified)} />}
          </div>
        </DocsPage>
      </DocsLayout>
    </Provider>
  );
}
