import { type SerializedPageTree, useFumadocsLoader } from "fumadocs-core/source/client";
import type { TOCItemType } from "fumadocs-core/toc";
import { DocsLayout } from "fumadocs-ui/layouts/spacious";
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
      <DocsLayout {...baseOptions()} tree={data.tree}>
        <DocsPage toc={toc} tableOfContent={{ style: "clerk" }}>
          <div className="space-y-2 border-b border-fd-border pb-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0 flex-1 space-y-1.5">
                <DocsTitle>{title}</DocsTitle>
                {description && (
                  <DocsDescription className="mb-0">{description}</DocsDescription>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-1.5 sm:pt-1">
                <MarkdownCopyButton markdownUrl={markdownUrl} />
                <ViewOptionsPopover markdownUrl={markdownUrl} githubUrl={githubUrl} />
              </div>
            </div>
          </div>
          {children}
          <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-fd-border pt-5 text-xs text-fd-muted-foreground">
            <EditOnGitHub href={githubUrl} />
            {lastModified && <PageLastUpdate date={new Date(lastModified)} />}
          </footer>
        </DocsPage>
      </DocsLayout>
    </Provider>
  );
}
