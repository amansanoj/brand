import { ArrowLeft, MagnifyingGlass } from "@phosphor-icons/react";
import { type SerializedPageTree, useFumadocsLoader } from "fumadocs-core/source/client";
import { buttonVariants } from "fumadocs-ui/components/ui/button";
import { useSearchContext } from "fumadocs-ui/contexts/search";
import { DocsLayout } from "fumadocs-ui/layouts/spacious";
import { DocsDescription, DocsPage, DocsTitle } from "fumadocs-ui/layouts/spacious/page";
import { Provider, type ProviderProps } from "@/components/provider";
import { baseOptions } from "@/lib/layout.shared";

function RecoveryActions() {
  const { setOpenSearch } = useSearchContext();

  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <a href="/" className={buttonVariants({ variant: "primary", className: "min-h-11 gap-2 px-4" })}>
        <ArrowLeft size={18} aria-hidden="true" />
        Back to Overview
      </a>
      <button
        type="button"
        onClick={() => setOpenSearch(true)}
        className={buttonVariants({ variant: "outline", className: "min-h-11 gap-2 px-4" })}
      >
        <MagnifyingGlass size={18} aria-hidden="true" />
        Search documentation
      </button>
    </div>
  );
}

export function NotFound({ tree, ...props }: ProviderProps & { tree: SerializedPageTree }) {
  const data = useFumadocsLoader({ tree });

  return (
    <Provider {...props}>
      <DocsLayout {...baseOptions()} tree={data.tree}>
        <DocsPage
          breadcrumb={{ enabled: false }}
          footer={{ enabled: false }}
          tableOfContent={{ enabled: false }}
          tableOfContentPopover={{ enabled: false }}
        >
          <div className="max-w-2xl">
            <div className="space-y-2 border-b border-fd-border pb-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1 space-y-1.5">
                  <DocsTitle>Page not found</DocsTitle>
                  <DocsDescription className="mb-0">
                    The page you're looking for may have moved or no longer exists.
                  </DocsDescription>
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-3 pt-5">
              <p className="text-sm text-fd-muted-foreground">Error 404</p>
              <RecoveryActions />
            </div>
          </div>
        </DocsPage>
      </DocsLayout>
    </Provider>
  );
}
