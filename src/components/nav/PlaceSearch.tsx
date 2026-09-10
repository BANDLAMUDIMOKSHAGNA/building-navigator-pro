import { Search } from "lucide-react";
import { CATEGORY_META } from "@/data/categories";
import type { Floor, Place } from "@/data/types";
import { Input } from "@/components/ui/input";

export function searchPlaces(places: Place[], query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return places
    .filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        CATEGORY_META[p.category].label.toLowerCase().includes(q),
    )
    .slice(0, 12);
}

interface SearchResultsProps {
  results: Place[];
  floors: Floor[];
  onSelect: (place: Place) => void;
  emptyLabel?: string;
}

export function SearchResults({ results, floors, onSelect, emptyLabel }: SearchResultsProps) {
  if (results.length === 0) {
    return emptyLabel ? (
      <p className="px-4 py-6 text-center text-sm text-muted-foreground">{emptyLabel}</p>
    ) : null;
  }

  return (
    <ul className="divide-y divide-border">
      {results.map((place) => {
        const meta = CATEGORY_META[place.category];
        const Icon = meta.icon;
        const floor = floors.find((f) => f.id === place.floorId);
        return (
          <li key={place.id}>
            <button
              type="button"
              onClick={() => onSelect(place)}
              className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-muted"
            >
              <span
                className="flex size-9 shrink-0 items-center justify-center rounded-lg"
                style={{ backgroundColor: meta.color, opacity: 0.95 }}
              >
                <Icon className="size-4 text-card" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{place.name}</span>
                <span className="block truncate text-xs text-muted-foreground">
                  {meta.label} · {place.code} · {floor?.name ?? "Floor"}
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  size?: "lg" | "md";
}

export function SearchField({ value, onChange, placeholder, size = "md" }: SearchFieldProps) {
  return (
    <div className="relative">
      <Search
        className={`pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground ${
          size === "lg" ? "size-5" : "size-4"
        }`}
      />
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder ?? "Search for a room, lab, shop..."}
        className={
          size === "lg"
            ? "h-14 rounded-xl border-border bg-card pl-12 text-base shadow-soft"
            : "h-11 rounded-xl bg-card pl-10"
        }
      />
    </div>
  );
}
