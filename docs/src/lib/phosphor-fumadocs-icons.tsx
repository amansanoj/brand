import type { ComponentType } from "react";
import {
  Airplay,
  ArrowLeft,
  ArrowRight,
  ArrowSquareOut,
  ArrowUpRight,
  CaretDown,
  CaretLeft,
  CaretRight,
  CaretUpDown,
  ChatCircle,
  Check,
  CheckCircle,
  ClipboardText,
  Copy,
  DotsThree,
  File,
  Folder,
  FolderOpen,
  GitFork,
  Hash,
  House,
  Info,
  Lightbulb,
  Link,
  MagnifyingGlass,
  MagnifyingGlassMinus,
  MagnifyingGlassPlus,
  Monitor,
  Moon,
  PencilSimple,
  SidebarSimple,
  Star,
  Sun,
  SunHorizon,
  TextAlignLeft,
  Translate,
  Warning,
  WarningCircle,
  X,
  XCircle,
  type IconProps,
} from "@phosphor-icons/react";

function wrap(Icon: ComponentType<IconProps>) {
  return function PhosphorFumadocsIcon(props: IconProps) {
    return <Icon weight="regular" {...props} />;
  };
}

export const FdAirplay = wrap(Airplay);
export const FdArrowLeft = wrap(ArrowLeft);
export const FdArrowRight = wrap(ArrowRight);
export const FdArrowUpRight = wrap(ArrowUpRight);
export const FdCheck = wrap(Check);
export const FdChevronDown = wrap(CaretDown);
export const FdChevronLeft = wrap(CaretLeft);
export const FdChevronRight = wrap(CaretRight);
export const FdChevronsUpDown = wrap(CaretUpDown);
export const FdCircleCheck = wrap(CheckCircle);
export const FdCircleExclamationPoint = wrap(WarningCircle);
export const FdCircleX = wrap(XCircle);
export const FdClipboard = wrap(ClipboardText);
export const FdCopyCheck = wrap(Check);
export const FdCopy = wrap(Copy);
export const FdEllipsis = wrap(DotsThree);
export const FdExternalLink = wrap(ArrowSquareOut);
export const FdFile = wrap(File);
export const FdFolderOpen = wrap(FolderOpen);
export const FdFolder = wrap(Folder);
export const FdGitFork = wrap(GitFork);
export const FdHash = wrap(Hash);
export const FdHouse = wrap(House);
export const FdInfo = wrap(Info);
export const FdLanguages = wrap(Translate);
export const FdLightbulb = wrap(Lightbulb);
export const FdLink = wrap(Link);
export const FdMessageCircle = wrap(ChatCircle);
export const FdMonitor = wrap(Monitor);
export const FdMoon = wrap(Moon);
export const FdPanelLeft = wrap(SidebarSimple);
export const FdSearch = wrap(MagnifyingGlass);
export const FdSquarePen = wrap(PencilSimple);
export const FdStar = wrap(Star);
export const FdSunMoon = wrap(SunHorizon);
export const FdSun = wrap(Sun);
export const FdTextAlignStart = wrap(TextAlignLeft);
export const FdTriangleExclamationPoint = wrap(Warning);
export const FdX = wrap(X);
export const FdZoomIn = wrap(MagnifyingGlassPlus);
export const FdZoomOut = wrap(MagnifyingGlassMinus);

export const FUMADOCS_LUCIDE_TO_EXPORT: Record<string, string> = {
  "airplay": "FdAirplay",
  "arrow-left": "FdArrowLeft",
  "arrow-right": "FdArrowRight",
  "arrow-up-right": "FdArrowUpRight",
  "check": "FdCheck",
  "chevron-down": "FdChevronDown",
  "chevron-left": "FdChevronLeft",
  "chevron-right": "FdChevronRight",
  "chevrons-up-down": "FdChevronsUpDown",
  "circle-check": "FdCircleCheck",
  "circle-exclamation-point": "FdCircleExclamationPoint",
  "circle-x": "FdCircleX",
  "clipboard": "FdClipboard",
  "copy-check": "FdCopyCheck",
  "copy": "FdCopy",
  "ellipsis": "FdEllipsis",
  "external-link": "FdExternalLink",
  "file": "FdFile",
  "folder-open": "FdFolderOpen",
  "folder": "FdFolder",
  "git-fork": "FdGitFork",
  "hash": "FdHash",
  "house": "FdHouse",
  "info": "FdInfo",
  "languages": "FdLanguages",
  "lightbulb": "FdLightbulb",
  "link": "FdLink",
  "message-circle": "FdMessageCircle",
  "monitor": "FdMonitor",
  "moon": "FdMoon",
  "panel-left": "FdPanelLeft",
  "search": "FdSearch",
  "square-pen": "FdSquarePen",
  "star": "FdStar",
  "sun-moon": "FdSunMoon",
  "sun": "FdSun",
  "text-align-start": "FdTextAlignStart",
  "triangle-exclamation-point": "FdTriangleExclamationPoint",
  "x": "FdX",
  "zoom-in": "FdZoomIn",
  "zoom-out": "FdZoomOut",
};
