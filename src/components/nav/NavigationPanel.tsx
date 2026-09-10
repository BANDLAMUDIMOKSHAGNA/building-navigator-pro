import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpDown,
  CircleDot,
  Clock,
  Flag,
  MoveRight,
  Route as RouteIcon,
  Ruler,
} from "lucide-react";
import type { Floor, Place } from "@/data/types";
import { formatDistance, type RouteResult } from "@/lib/routing";
import { Button } from "@/components/ui/button";

const STEP_ICON = {
  start: CircleDot,
  straight: MoveRight,
  left: ArrowLeft,
  right: ArrowRight,
  up: ArrowUp,
  down: ArrowDown,
  arrive: Flag,
};

interface NavigationPanelProps {
  origin: Place | null;
  destination: Place | null;
  route: RouteResult | null;
  floors: Floor[];
  navigating: boolean;
  onSwap: () => void;
  onStart: () => void;
}

export function NavigationPanel({
  origin,
  destination,
  route,
  floors,
  navigating,
  onSwap,
  onStart,
}: NavigationPanelProps) {
  const floorName = (id?: string) => floors.find((f) => f.id === id)?.name ?? "";

  return (
    <div className="surface-card p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-base font-semibold">Directions</h2>
        <Button variant="ghost" size="sm" onClick={onSwap} disabled={!origin || !destination}>
          <ArrowUpDown className="size-4" /> Swap
        </Button>
      </div>

      <div className="mt-4 space-y-3">
        <div className="flex items-start gap-3 rounded-xl bg-muted/60 px-3 py-2.5">
          <CircleDot className="mt-0.5 size-4 text-primary" />
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">Starting location</p>
            <p className="truncate text-sm font-medium">
              {origin ? `${origin.name} · ${floorName(origin.floorId)}` : "Not set"}
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3 rounded-xl bg-muted/60 px-3 py-2.5">
          <Flag className="mt-0.5 size-4 text-destructive" />
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">Destination</p>
            <p className="truncate text-sm font-medium">
              {destination
                ? `${destination.name} · ${floorName(destination.floorId)}`
                : "Search or tap a room on the map"}
            </p>
          </div>
        </div>
      </div>

      {route ? (
        <>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-border px-3 py-2.5">
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Ruler className="size-3.5" /> Distance
              </p>
              <p className="mt-1 font-display text-lg font-semibold">
                {formatDistance(route.distanceMeters)}
              </p>
            </div>
            <div className="rounded-xl border border-border px-3 py-2.5">
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Clock className="size-3.5" /> Walking time
              </p>
              <p className="mt-1 font-display text-lg font-semibold">
                {route.durationMinutes} min
              </p>
            </div>
          </div>

          <Button className="mt-4 w-full" size="lg" onClick={onStart} disabled={navigating}>
            <RouteIcon className="size-4" />
            {navigating ? "Navigation started" : "Start navigation"}
          </Button>

          <ol className="mt-5 space-y-3">
            {route.steps.map((step, i) => {
              const Icon = STEP_ICON[step.icon];
              return (
                <li key={i} className="flex gap-3">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                    <Icon className="size-4" />
                  </span>
                  <div className="min-w-0 pt-1">
                    <p className="text-sm leading-snug">{step.instruction}</p>
                    {step.distanceMeters > 0 ? (
                      <p className="text-xs text-muted-foreground">
                        {formatDistance(step.distanceMeters)}
                      </p>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ol>
        </>
      ) : (
        <p className="mt-5 text-sm text-muted-foreground">
          Pick a destination to see the route, distance and step-by-step directions.
        </p>
      )}
    </div>
  );
}
