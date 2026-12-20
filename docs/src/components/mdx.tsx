import defaultMdxComponents from "fumadocs-ui/mdx";
import { DocsBody } from "fumadocs-ui/layouts/spacious/page";
import { Accordion, Accordions } from "fumadocs-ui/components/accordion";
import { Callout } from "fumadocs-ui/components/callout";
import { Card, Cards } from "fumadocs-ui/components/card";
import { File, Files, Folder } from "fumadocs-ui/components/files";
import { Step, Steps } from "fumadocs-ui/components/steps";
import type { ComponentProps } from "react";
import { Tab as FumadocsTab, Tabs } from "fumadocs-ui/components/tabs";

function Tab(props: ComponentProps<typeof FumadocsTab>) {
  return <FumadocsTab keepMounted {...props} />;
}
import { TypeTable } from "fumadocs-ui/components/type-table";
import type { MDXComponents } from "mdx/types";
import { AppIconSpecimens } from "@/components/specimens/AppIconSpecimens";
import { BrandSnapshot } from "@/components/specimens/BrandSnapshot";
import { ColorPalette } from "@/components/specimens/ColorPalette";
import { TypographyPlayground } from "@/components/specimens/TypographyPlayground";
import { LayoutSpecimens } from "@/components/specimens/LayoutSpecimens";
import { ElevationMotionSpecimens } from "@/components/specimens/ElevationMotionSpecimens";
import { LogoSpecimens } from "@/components/specimens/LogoSpecimens";
import { TokenExplorer } from "@/components/specimens/TokenExplorer";
import { ContrastChecker } from "@/components/specimens/ContrastChecker";
import { ComponentSpecimens } from "@/components/specimens/ComponentSpecimens";
import { CopyAgentInstructions } from "@/components/specimens/CopyAgentInstructions";
import { DoDontComparison } from "@/components/specimens/ui";

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    Accordion,
    Accordions,
    Callout,
    Card,
    Cards,
    File,
    Files,
    Folder,
    Step,
    Steps,
    Tab,
    Tabs,
    TypeTable,
    AppIconSpecimens,
    BrandSnapshot,
    ColorPalette,
    TypographyPlayground,
    LayoutSpecimens,
    ElevationMotionSpecimens,
    LogoSpecimens,
    TokenExplorer,
    ContrastChecker,
    ComponentSpecimens,
    CopyAgentInstructions,
    DoDontComparison,
    ...components,
  } satisfies MDXComponents;
}

export default getMDXComponents({ wrapper: DocsBody });
