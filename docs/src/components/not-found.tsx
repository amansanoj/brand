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
          <div className="flex max-w-lg flex-col gap-4 py-16 sm:py-24">
            <p className="font-display text-5xl font-semibold tracking-tight text-fd-primary">404</p>
            <DocsTitle>Page not found</DocsTitle>
            <DocsDescription className="mb-2 text-base">
              The page you're looking for may have moved or no longer exists.
            </DocsDescription>
            <RecoveryActions />
          </div>
        </DocsPage>
      </DocsLayout>
    </Provider>
  );
}
