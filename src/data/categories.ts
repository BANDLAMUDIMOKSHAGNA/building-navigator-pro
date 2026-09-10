import {
  ArrowUpDown,
  BookOpen,
  Briefcase,
  DoorOpen,
  FlaskConical,
  GraduationCap,
  Layers,
  Presentation,
  ShoppingBag,
  Toilet,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";
import type { PlaceCategory } from "./types";

export const CATEGORY_META: Record<
  PlaceCategory,
  { label: string; icon: LucideIcon; color: string; text: string; chip: string }
> = {
  classroom: {
    label: "Classroom",
    icon: GraduationCap,
    color: "var(--cat-classroom)",
    text: "text-cat-classroom",
    chip: "bg-cat-classroom/12 text-cat-classroom",
  },
  lab: {
    label: "Laboratory",
    icon: FlaskConical,
    color: "var(--cat-lab)",
    text: "text-cat-lab",
    chip: "bg-cat-lab/12 text-cat-lab",
  },
  office: {
    label: "Office",
    icon: Briefcase,
    color: "var(--cat-office)",
    text: "text-cat-office",
    chip: "bg-cat-office/12 text-cat-office",
  },
  library: {
    label: "Library",
    icon: BookOpen,
    color: "var(--cat-library)",
    text: "text-cat-library",
    chip: "bg-cat-library/12 text-cat-library",
  },
  canteen: {
    label: "Food & Canteen",
    icon: UtensilsCrossed,
    color: "var(--cat-canteen)",
    text: "text-cat-canteen",
    chip: "bg-cat-canteen/12 text-cat-canteen",
  },
  restroom: {
    label: "Restroom",
    icon: Toilet,
    color: "var(--cat-restroom)",
    text: "text-cat-restroom",
    chip: "bg-cat-restroom/12 text-cat-restroom",
  },
  elevator: {
    label: "Elevator",
    icon: ArrowUpDown,
    color: "var(--cat-elevator)",
    text: "text-cat-elevator",
    chip: "bg-cat-elevator/12 text-cat-elevator",
  },
  stairs: {
    label: "Stairs",
    icon: Layers,
    color: "var(--cat-stairs)",
    text: "text-cat-stairs",
    chip: "bg-cat-stairs/12 text-cat-stairs",
  },
  shop: {
    label: "Shop",
    icon: ShoppingBag,
    color: "var(--cat-shop)",
    text: "text-cat-shop",
    chip: "bg-cat-shop/12 text-cat-shop",
  },
  auditorium: {
    label: "Hall",
    icon: Presentation,
    color: "var(--cat-auditorium)",
    text: "text-cat-auditorium",
    chip: "bg-cat-auditorium/12 text-cat-auditorium",
  },
  entrance: {
    label: "Entrance",
    icon: DoorOpen,
    color: "var(--cat-entrance)",
    text: "text-cat-entrance",
    chip: "bg-cat-entrance/12 text-cat-entrance",
  },
};

export const CATEGORY_LIST = Object.keys(CATEGORY_META) as PlaceCategory[];
