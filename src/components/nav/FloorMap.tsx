import { Minus, Navigation, Plus, RotateCcw } from "lucide-react";
import { useMemo, useState } from "react";
import { CATEGORY_META } from "@/data/categories";
import type { Floor, NavNode, Place } from "@/data/types";
import { Button } from "@/components/ui/button";

interface FloorMapProps {
  floor: Floor;
  places: Place[];
  routePoints: NavNode[];
  originPlace?: Place | null;
  destinationPlace?: Place | null;
  selectedId?: string | null;
  onSelect: (place: Place) => void;
}

const LEGEND_ORDER = [
  "classroom",
  "lab",
  "library",
  "canteen",
  "shop",
  "office",
  "restroom",
  "elevator",
  "stairs",
] as const;

export function FloorMap({
  floor,
  places,
  routePoints,
  originPlace,
  destinationPlace,
  selectedId,
  onSelect,
}: FloorMapProps) {
  const [zoom, setZoom] = useState(1);

  const routeLine = useMemo(() => {
    const pts: { x: number; y: number }[] = routePoints.map((n) => ({ x: n.x, y: n.y }));
    if (originPlace && originPlace.floorId === floor.id) {
      pts.unshift({
        x: originPlace.x + originPlace.width / 2,
        y: originPlace.y + originPlace.height / 2,
      });
    }
    if (destinationPlace && destinationPlace.floorId === floor.id) {
      pts.push({
        x: destinationPlace.x + destinationPlace.width / 2,
        y: destinationPlace.y + destinationPlace.height / 2,
      });
    }
    return pts;
  }, [routePoints, originPlace, destinationPlace, floor.id]);

  const viewW = floor.width / zoom;
  const viewH = floor.height / zoom;
  const viewX = (floor.width - viewW) / 2;
  const viewY = (floor.height - viewH) / 2;

  return (
    <div className="relative overflow-hidden rounded-2xl border border-border bg-map-bg">
      <div className="absolute right-3 top-3 z-10 flex flex-col gap-1.5 rounded-xl border border-border bg-card p-1 shadow-soft">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Zoom in"
          onClick={() => setZoom((z) => Math.min(2.5, +(z + 0.25).toFixed(2)))}
        >
          <Plus className="size-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Zoom out"
          onClick={() => setZoom((z) => Math.max(1, +(z - 0.25).toFixed(2)))}
        >
          <Minus className="size-4" />
        </Button>
        <Button variant="ghost" size="icon" aria-label="Reset zoom" onClick={() => setZoom(1)}>
          <RotateCcw className="size-4" />
        </Button>
      </div>

      <svg
        role="img"
        aria-label={`Indoor map of ${floor.name}`}
        viewBox={`${viewX} ${viewY} ${viewW} ${viewH}`}
        className="block w-full"
        style={{ aspectRatio: `${floor.width} / ${floor.height}` }}
      >
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path
              d="M 40 0 L 0 0 0 40"
              fill="none"
              stroke="var(--border)"
              strokeWidth="0.6"
              opacity="0.5"
            />
          </pattern>
          <marker id="route-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--primary)" />
          </marker>
        </defs>

        <rect x="0" y="0" width={floor.width} height={floor.height} fill="url(#grid)" />

        {/* corridor band */}
        <rect
          x="20"
          y="290"
          width={floor.width - 40}
          height="60"
          rx="10"
          fill="var(--map-corridor)"
        />

        {places.map((place) => {
          const meta = CATEGORY_META[place.category];
          const isSelected = selectedId === place.id;
          const isOrigin = originPlace?.id === place.id;
          const isDest = destinationPlace?.id === place.id;
          return (
            <g
              key={place.id}
              className="cursor-pointer"
              onClick={() => onSelect(place)}
              role="button"
              tabIndex={0}
              aria-label={place.name}
              onKeyDown={(e) => {
                if (e.key === "Enter") onSelect(place);
              }}
            >
              <rect
                x={place.x}
                y={place.y}
                width={place.width}
                height={place.height}
                rx="12"
                fill={meta.color}
                fillOpacity={isSelected || isDest || isOrigin ? 0.28 : 0.13}
                stroke={isDest || isOrigin || isSelected ? "var(--primary)" : meta.color}
                strokeWidth={isDest || isOrigin || isSelected ? 3 : 1.5}
              />
              <text
                x={place.x + place.width / 2}
                y={place.y + place.height / 2 - 6}
                textAnchor="middle"
                fontSize="15"
                fontWeight="600"
                fill="var(--foreground)"
              >
                {place.name.length > 20 ? `${place.name.slice(0, 19)}…` : place.name}
              </text>
              <text
                x={place.x + place.width / 2}
                y={place.y + place.height / 2 + 16}
                textAnchor="middle"
                fontSize="13"
                fill="var(--muted-foreground)"
              >
                {place.code}
              </text>
            </g>
          );
        })}

        {routeLine.length > 1 ? (
          <>
            <polyline
              points={routeLine.map((p) => `${p.x},${p.y}`).join(" ")}
              fill="none"
              stroke="var(--primary)"
              strokeOpacity="0.18"
              strokeWidth="16"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <polyline
              points={routeLine.map((p) => `${p.x},${p.y}`).join(" ")}
              fill="none"
              stroke="var(--primary)"
              strokeWidth="5"
              strokeDasharray="14 10"
              strokeLinecap="round"
              strokeLinejoin="round"
              markerEnd="url(#route-arrow)"
            />
          </>
        ) : null}

        {originPlace && originPlace.floorId === floor.id ? (
          <g>
            <circle
              cx={originPlace.x + originPlace.width / 2}
              cy={originPlace.y + originPlace.height / 2}
              r="16"
              fill="var(--primary)"
              fillOpacity="0.2"
            />
            <circle
              cx={originPlace.x + originPlace.width / 2}
              cy={originPlace.y + originPlace.height / 2}
              r="8"
              fill="var(--primary)"
              stroke="var(--card)"
              strokeWidth="3"
            />
          </g>
        ) : null}

        {destinationPlace && destinationPlace.floorId === floor.id ? (
          <g
            transform={`translate(${destinationPlace.x + destinationPlace.width / 2}, ${
              destinationPlace.y + destinationPlace.height / 2
            })`}
          >
            <circle r="15" fill="var(--destructive)" stroke="var(--card)" strokeWidth="3" />
            <circle r="5" fill="var(--card)" />
          </g>
        ) : null}
      </svg>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border bg-card px-4 py-3">
        <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <Navigation className="size-3.5 text-primary" /> Legend
        </span>
        {LEGEND_ORDER.map((key) => {
          const meta = CATEGORY_META[key];
          return (
            <span key={key} className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span
                className="size-3 rounded-[4px]"
                style={{ backgroundColor: meta.color, opacity: 0.75 }}
              />
              {meta.label}
            </span>
          );
        })}
      </div>
    </div>
  );
}
