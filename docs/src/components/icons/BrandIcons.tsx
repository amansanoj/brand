import type { SVGProps } from "react";
import {
  siAstro,
  siBun,
  siCss,
  siGithub,
  siHtml5,
  siJavascript,
  siNpm,
  siPnpm,
  siReact,
  siTailwindcss,
  siTypescript,
  siVite,
  siYarn,
  type SimpleIcon,
} from "simple-icons";

export interface BrandIconProps extends Omit<SVGProps<SVGSVGElement>, "children"> {
  /** Pixel size for both width and height (defaults to 16). */
  size?: number | string;
  /** Render using the brand's official hex color instead of `currentColor`. */
  colored?: boolean;
  /** Accessible label. Omit for decorative icons (`aria-hidden="true"`). */
  label?: string;
}

function createBrandIcon(icon: SimpleIcon) {
  function BrandIcon({
    size = 16,
    colored = false,
    label,
    className,
    style,
    ...rest
  }: BrandIconProps) {
    const isLabeled = Boolean(label);
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        width={size}
        height={size}
        fill={colored ? `#${icon.hex}` : "currentColor"}
        className={className}
        style={style}
        role={isLabeled ? "img" : undefined}
        aria-label={isLabeled ? label : undefined}
        aria-hidden={isLabeled ? undefined : true}
        {...rest}
      >
        <path d={icon.path} />
      </svg>
    );
  }
  BrandIcon.displayName = `BrandIcon(${icon.title})`;
  return BrandIcon;
}

export const GitHubIcon = createBrandIcon(siGithub);
export const NpmIcon = createBrandIcon(siNpm);
export const BunIcon = createBrandIcon(siBun);
export const PnpmIcon = createBrandIcon(siPnpm);
export const YarnIcon = createBrandIcon(siYarn);
export const ReactIcon = createBrandIcon(siReact);
export const AstroIcon = createBrandIcon(siAstro);
export const ViteIcon = createBrandIcon(siVite);
export const TailwindIcon = createBrandIcon(siTailwindcss);
export const TypeScriptIcon = createBrandIcon(siTypescript);
export const JavaScriptIcon = createBrandIcon(siJavascript);
export const HtmlIcon = createBrandIcon(siHtml5);
export const CssIcon = createBrandIcon(siCss);
