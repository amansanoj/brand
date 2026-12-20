import type { APIRoute, GetStaticPaths } from "astro";
import {
  APP_ICON_CONFIG,
  REFERENCE_APP_ICONS,
  computeAppIconLayout,
  rasterizeSvg,
  type AppIconTheme,
  type AppIconVariant,
} from "@/lib/app-icons";

export const prerender = true;

type IconProps = {
  title: string;
  theme: AppIconTheme;
  variant: AppIconVariant;
  format: "svg" | "png";
  size: number;
};

const svgCache = new Map<string, string>();

export const getStaticPaths = (() => {
  const paths: Array<{ params: { file: string }; props: IconProps }> = [];
  for (const item of REFERENCE_APP_ICONS) {
    for (const theme of ["dark", "light"] as const) {
      paths.push({
        params: { file: `${item.slug}-${theme}.svg` },
        props: { title: item.name, theme, variant: "standard", format: "svg", size: APP_ICON_CONFIG.sizes.master },
      });
      for (const size of [
        APP_ICON_CONFIG.sizes.master,
        APP_ICON_CONFIG.sizes.pwaLarge,
        APP_ICON_CONFIG.sizes.pwaSmall,
        APP_ICON_CONFIG.sizes.appleTouch,
      ]) {
        paths.push({
          params: { file: `${item.slug}-${theme}-${size}.png` },
          props: { title: item.name, theme, variant: "standard", format: "png", size },
        });
      }
      paths.push({
        params: { file: `${item.slug}-${theme}-maskable-${APP_ICON_CONFIG.sizes.maskable}.png` },
        props: {
          title: item.name,
          theme,
          variant: "maskable",
          format: "png",
          size: APP_ICON_CONFIG.sizes.maskable,
        },
      });
    }
  }
  return paths;
}) satisfies GetStaticPaths;

export const GET: APIRoute<IconProps> = async ({ props }) => {
  const key = `${props.title}|${props.theme}|${props.variant}`;
  let svg = svgCache.get(key);
  if (!svg) {
    svg = (await computeAppIconLayout({ title: props.title, theme: props.theme, variant: props.variant })).svg;
    svgCache.set(key, svg);
  }
  if (props.format === "svg") {
    return new Response(svg, {
      headers: {
        "Content-Type": "image/svg+xml; charset=utf-8",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  }
  const png = rasterizeSvg(svg, props.size);
  return new Response(new Uint8Array(png), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
};
