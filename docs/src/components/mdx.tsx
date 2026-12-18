import defaultMdxComponents from "fumadocs-ui/mdx";
import { DocsBody } from "fumadocs-ui/layouts/spacious/page";
import { Tab, Tabs } from "fumadocs-ui/components/tabs";
import { Callout } from "fumadocs-ui/components/callout";
import { Card, Cards } from "fumadocs-ui/components/card";
import type { MDXComponents } from "mdx/types";
import { ColorPalette } from "@/components/specimens/ColorPalette";
import { TypographyPlayground } from "@/components/specimens/TypographyPlayground";
import { LayoutSpecimens } from "@/components/specimens/LayoutSpecimens";
import { ElevationMotionSpecimens } from "@/components/specimens/ElevationMotionSpecimens";
import { LogoSpecimens } from "@/components/specimens/LogoSpecimens";
import { TokenExplorer } from "@/components/specimens/TokenExplorer";
import { ContrastChecker } from "@/components/specimens/ContrastChecker";
import { ComponentSpecimens } from "@/components/specimens/ComponentSpecimens";

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    Tabs,
    Tab,
    Callout,
    Card,
    Cards,
    ColorPalette,
    TypographyPlayground,
    LayoutSpecimens,
    ElevationMotionSpecimens,
    LogoSpecimens,
    TokenExplorer,
    ContrastChecker,
    ComponentSpecimens,
    ...components,
  } satisfies MDXComponents;
}

export default getMDXComponents({ wrapper: DocsBody });
