import {
  SearchDialog,
  SearchDialogClose,
  SearchDialogContent,
  SearchDialogHeader,
  SearchDialogIcon,
  SearchDialogInput,
  SearchDialogList,
  SearchDialogOverlay,
} from "fumadocs-ui/components/dialog/search";
import type { SharedProps } from "fumadocs-ui/contexts/search";
import { useStaticSearch } from "fumadocs-core/search/client";

export default function DefaultSearchDialog(props: SharedProps) {
  const search = useStaticSearch({
    from: "/brand/api/search.json",
  });

  return (
    <SearchDialog {...search} {...props}>
      <SearchDialogOverlay className="bg-black/45 backdrop-blur-none" />
      <SearchDialogContent>
        <SearchDialogHeader>
          <SearchDialogIcon />
          <SearchDialogInput placeholder="Search tokens, components, rules…" />
          <SearchDialogClose />
        </SearchDialogHeader>
        <SearchDialogList />
      </SearchDialogContent>
    </SearchDialog>
  );
}
