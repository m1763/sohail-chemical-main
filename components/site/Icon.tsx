import {
  Atom,
  Award,
  BadgeCheck,
  Beaker,
  Boxes,
  CalendarClock,
  ClipboardCheck,
  ClipboardList,
  Disc3,
  Droplet,
  Droplets,
  Factory,
  FileCheck2,
  FileText,
  Filter,
  FlaskConical,
  Globe2,
  GraduationCap,
  HardHat,
  Headset,
  Layers,
  Leaf,
  Microscope,
  Package,
  PackageSearch,
  Palette,
  Pill,
  Ruler,
  Search,
  ShieldCheck,
  Ship,
  Sparkles,
  Stethoscope,
  Syringe,
  TestTubes,
  TrendingDown,
  Truck,
  Wheat,
  type LucideIcon,
} from "lucide-react";

/**
 * Icon registry.
 *
 * Icons are referenced by name in the profile-derived data files and in the
 * admin product form, so they are mapped explicitly here — that keeps them in
 * the bundle and out of a dynamic import that Next cannot statically analyse.
 */
const ICONS: Record<string, LucideIcon> = {
  Atom,
  Award,
  BadgeCheck,
  Beaker,
  Boxes,
  CalendarClock,
  ClipboardCheck,
  ClipboardList,
  Disc3,
  Droplet,
  Droplets,
  Factory,
  FileCheck2,
  FileText,
  Filter,
  FlaskConical,
  Globe2,
  GraduationCap,
  HardHat,
  Headset,
  Layers,
  Leaf,
  Microscope,
  Package,
  PackageSearch,
  Palette,
  Pill,
  Ruler,
  Search,
  ShieldCheck,
  Ship,
  Sparkles,
  Stethoscope,
  Syringe,
  TestTubes,
  TrendingDown,
  Truck,
  Wheat,
};

/** Names offered in the admin product/category icon picker. */
export const ICON_NAMES = Object.keys(ICONS).sort();

export function Icon({
  name,
  className,
  strokeWidth = 1.75,
}: {
  name?: string | null;
  className?: string;
  strokeWidth?: number;
}) {
  const Cmp = (name && ICONS[name]) || FlaskConical;
  return <Cmp className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
}
