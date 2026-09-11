import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Building2, LocateFixed, MapPin } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { FloorMap } from "@/components/nav/FloorMap";
import { NavigationPanel } from "@/components/nav/NavigationPanel";
import { SearchField, SearchResults, searchPlaces } from "@/components/nav/PlaceSearch";
import { Button } from "@/components/ui/button";
import { CATEGORY_META } from "@/data/categories";
import { useDataset } from "@/data/store";
import type { Place } from "@/data/types";
import { findRoute } from "@/lib/routing";
import { toast } from "sonner";

export const Route = createFileRoute("/navigate/$buildingId")({
  validateSearch: (search: Record<string, unknown>) => ({
    to: typeof search.to === "string" ? search.to : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Indoor Navigation — IndoorNav" },
      {
        name: "description",
        content:
          "Interactive indoor map with floor selector, destination search, route visualisation, distance and walking time.",
      },
      { property: "og:title", content: "Indoor Navigation — IndoorNav" },
      {
        property: "og:description",
        content: "Navigate between rooms, labs and facilities inside the building.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: NavigatePage,
});

function NavigatePage() {
  const { buildingId } = Route.useParams();
  const { to } = Route.useSearch();
  const dataset = useDataset();

  const building = dataset.buildings.find((b) => b.id === buildingId);
  const floors = useMemo(
    () =>
      dataset.floors
        .filter((f) => f.buildingId === buildingId)
        .sort((a, b) => a.level - b.level),
    [dataset.floors, buildingId],
  );
  const buildingPlaces = useMemo(
    () => dataset.places.filter((p) => p.buildingId === buildingId),
    [dataset.places, buildingId],
  );

  const defaultOrigin =
    buildingPlaces.find((p) => p.category === "entrance") ?? buildingPlaces[0] ?? null;

  const [activeFloorId, setActiveFloorId] = useState(floors[0]?.id ?? "");
  const [origin, setOrigin] = useState<Place | null>(defaultOrigin);
  const [destination, setDestination] = useState<Place | null>(null);
  const [query, setQuery] = useState("");
  const [navigating, setNavigating] = useState(false);

  useEffect(() => {
    if (floors.length && !floors.some((f) => f.id === activeFloorId)) {
      setActiveFloorId(floors[0].id);
    }
  }, [floors, activeFloorId]);

  useEffect(() => {
    if (!to) return;
    const target = buildingPlaces.find((p) => p.id === to);
    if (target) {
      setDestination(target);
      setActiveFloorId(target.floorId);
    }
  }, [to, buildingPlaces]);

  const results = useMemo(() => searchPlaces(buildingPlaces, query), [buildingPlaces, query]);
  const route = useMemo(
    () => (origin && destination ? findRoute(dataset, origin, destination) : null),
    [dataset, origin, destination],
  );

  const activeFloor = floors.find((f) => f.id === activeFloorId) ?? floors[0];
  const floorPlaces = buildingPlaces.filter((p) => p.floorId === activeFloor?.id);
  const routePoints =
    route?.segments.find((s) => s.floorId === activeFloor?.id)?.points ?? [];

  const nearby = useMemo(() => {
    if (!destination) return [];
    return buildingPlaces
      .filter((p) => p.floorId === destination.floorId && p.id !== destination.id)
      .map((p) => ({
        place: p,
        d: Math.hypot(p.x - destination.x, p.y - destination.y),
      }))
      .sort((a, b) => a.d - b.d)
      .slice(0, 5)
      .map((x) => x.place);
  }, [destination, buildingPlaces]);

  if (!building || !activeFloor) {
    return (
      <div className="flex min-h-screen flex-col">
        <SiteHeader />
        <main className="mx-auto flex max-w-3xl flex-1 flex-col items-center justify-center px-4 py-24 text-center">
          <h1 className="text-2xl font-semibold">Building not found</h1>
          <p className="mt-2 text-muted-foreground">
            This building may have been removed from the directory.
          </p>
          <Button asChild className="mt-6">
            <Link to="/buildings">Back to buildings</Link>
          </Button>
        </main>
        <SiteFooter />
      </div>
    );
  }

  const selectPlace = (place: Place) => {
    setDestination(place);
    setActiveFloorId(place.floorId);
    setQuery("");
    setNavigating(false);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="flex-1 bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
          <Link
            to="/buildings"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" /> All buildings
          </Link>

          <div className="mt-3 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="flex items-center gap-2 text-2xl font-semibold sm:text-3xl">
                <Building2 className="size-6 text-primary" /> {building.name}
              </h1>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                <MapPin className="size-3.5" /> {building.address} · {building.type}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {floors.map((floor) => (
                <Button
                  key={floor.id}
                  size="sm"
                  variant={floor.id === activeFloor.id ? "default" : "outline"}
                  onClick={() => setActiveFloorId(floor.id)}
                >
                  {floor.name}
                </Button>
              ))}
            </div>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
            <div className="space-y-4">
              <div className="relative">
                <SearchField
                  value={query}
                  onChange={setQuery}
                  placeholder={`Search rooms, labs and facilities in ${building.name.split("—")[0].trim()}`}
                />
                {query.trim() ? (
                  <div className="absolute inset-x-0 top-14 z-20 max-h-80 overflow-auto rounded-2xl border border-border bg-card shadow-lift">
                    <SearchResults
                      results={results}
                      floors={floors}
                      emptyLabel="No place matches your search."
                      onSelect={selectPlace}
                    />
                  </div>
                ) : null}
              </div>

              <FloorMap
                floor={activeFloor}
                places={floorPlaces}
                routePoints={routePoints}
                originPlace={origin}
                destinationPlace={destination}
                selectedId={destination?.id ?? null}
                onSelect={selectPlace}
              />

              {route && route.segments.length > 1 ? (
                <p className="rounded-xl border border-border bg-card px-4 py-3 text-sm text-muted-foreground">
                  This route continues on another floor. Switch floors above to follow the rest of
                  the path.
                </p>
              ) : null}

              {destination ? (
                <div className="surface-card p-5">
                  <h2 className="font-display text-base font-semibold">
                    Nearby places around {destination.name}
                  </h2>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {nearby.map((p) => {
                      const meta = CATEGORY_META[p.category];
                      const Icon = meta.icon;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => selectPlace(p)}
                          className="flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium transition-colors hover:bg-muted"
                        >
                          <Icon className="size-3.5" style={{ color: meta.color }} />
                          {p.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}
            </div>

            <div className="space-y-4">
              <div className="surface-card p-5">
                <h2 className="font-display text-base font-semibold">Your location</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Positioning is simulated — pick where you are standing right now.
                </p>
                <select
                  value={origin?.id ?? ""}
                  onChange={(e) =>
                    setOrigin(buildingPlaces.find((p) => p.id === e.target.value) ?? null)
                  }
                  className="mt-3 h-11 w-full rounded-xl border border-input bg-card px-3 text-sm"
                >
                  {buildingPlaces.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.code})
                    </option>
                  ))}
                </select>
                <Button
                  variant="outline"
                  className="mt-3 w-full"
                  onClick={() => {
                    const entrance =
                      buildingPlaces.find((p) => p.category === "entrance") ?? buildingPlaces[0];
                    setOrigin(entrance ?? null);
                    if (entrance) setActiveFloorId(entrance.floorId);
                  }}
                >
                  <LocateFixed className="size-4" /> Reset to main entrance
                </Button>
              </div>

              <NavigationPanel
                origin={origin}
                destination={destination}
                route={route}
                floors={floors}
                navigating={navigating}
                onSwap={() => {
                  if (!origin || !destination) return;
                  setOrigin(destination);
                  setDestination(origin);
                }}
                onStart={() => {
                  setNavigating(true);
                  toast.success("Navigation started", {
                    description: `Follow the highlighted route to ${destination?.name}.`,
                  });
                }}
              />
            </div>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
