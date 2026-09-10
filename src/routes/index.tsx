import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  Building2,
  Compass,
  Footprints,
  Layers3,
  MapPinned,
  MousePointerClick,
  Route as RouteIcon,
  Search,
  Accessibility,
} from "lucide-react";
import { useMemo, useState } from "react";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SearchField, SearchResults, searchPlaces } from "@/components/nav/PlaceSearch";
import { Button } from "@/components/ui/button";
import { useDataset } from "@/data/store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "IndoorNav — Indoor Navigation for Campuses, Malls & Hospitals" },
      {
        name: "description",
        content:
          "Find rooms, labs, shops and facilities inside large buildings. IndoorNav shows floor maps, routes, distance and step-by-step indoor directions.",
      },
      { property: "og:title", content: "IndoorNav — Indoor Navigation Made Simple" },
      {
        property: "og:description",
        content:
          "Search any room, lab or shop and get a highlighted indoor route with distance and walking time.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const FEATURES = [
  {
    icon: MapPinned,
    title: "Interactive floor maps",
    body: "Every floor is drawn as a live vector map — tap any room to see where it is.",
  },
  {
    icon: RouteIcon,
    title: "Turn-by-turn indoor routes",
    body: "Corridor-level directions across floors, including stairs and elevators.",
  },
  {
    icon: Footprints,
    title: "Distance & walking time",
    body: "Realistic estimates so you know exactly how long you need before class or a meeting.",
  },
  {
    icon: Layers3,
    title: "Multi-floor buildings",
    body: "Switch floors instantly and follow a route that continues on the next level.",
  },
  {
    icon: Accessibility,
    title: "Elevator-aware paths",
    body: "Elevator lobbies and staircases are mapped as real navigation nodes.",
  },
  {
    icon: Building2,
    title: "Any building type",
    body: "Colleges, schools, malls, hospitals, airports, offices and exhibition centers.",
  },
];

const STEPS = [
  { icon: Building2, title: "Choose a building", body: "Pick your campus, mall or hospital." },
  { icon: Search, title: "Search a place", body: "Type a room number, lab, shop or facility." },
  {
    icon: MousePointerClick,
    title: "See it on the map",
    body: "The destination is highlighted on the indoor floor plan.",
  },
  { icon: Compass, title: "Follow the route", body: "Walk with clear step-by-step directions." },
];

function Home() {
  const dataset = useDataset();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const results = useMemo(() => searchPlaces(dataset.places, query), [dataset.places, query]);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="flex-1">
        <section className="hero-surface border-b border-border">
          <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 md:py-24">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground shadow-soft">
              <Compass className="size-3.5 text-primary" /> Indoor wayfinding platform
            </span>
            <h1 className="mt-6 text-4xl font-bold leading-tight sm:text-5xl md:text-6xl">
              Never get lost <span className="text-gradient">inside a building</span> again
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base text-muted-foreground sm:text-lg">
              IndoorNav guides you room by room — from the main entrance to lab 302, the food
              court or the radiology department.
            </p>

            <div className="relative mx-auto mt-8 max-w-2xl text-left">
              <SearchField
                size="lg"
                value={query}
                onChange={setQuery}
                placeholder="Search for a room, lab, shop..."
              />
              {query.trim() ? (
                <div className="absolute inset-x-0 top-16 z-20 max-h-96 overflow-auto rounded-2xl border border-border bg-card shadow-lift">
                  <SearchResults
                    results={results}
                    floors={dataset.floors}
                    emptyLabel="No matching place found."
                    onSelect={(place) =>
                      navigate({
                        to: "/navigate/$buildingId",
                        params: { buildingId: place.buildingId },
                        search: { to: place.id },
                      })
                    }
                  />
                </div>
              ) : null}
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button asChild size="lg">
                <Link to="/buildings">Browse buildings</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link
                  to="/navigate/$buildingId"
                  params={{ buildingId: dataset.buildings[0]?.id ?? "" }}
                >
                  Try the sample campus
                </Link>
              </Button>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-semibold">Built for real indoor spaces</h2>
            <p className="mt-3 text-muted-foreground">
              Rooms, corridors, staircases and elevators are modelled as a navigation graph — not
              a static picture.
            </p>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <article key={f.title} className="surface-card p-6 transition-shadow hover:shadow-lift">
                <span className="flex size-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
                  <f.icon className="size-5" />
                </span>
                <h3 className="mt-4 text-base font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{f.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="border-y border-border bg-surface">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
            <h2 className="text-3xl font-semibold">How it works</h2>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((s, i) => (
                <div key={s.title} className="surface-card relative p-6">
                  <span className="absolute right-5 top-5 font-display text-3xl font-bold text-primary/15">
                    {i + 1}
                  </span>
                  <span className="flex size-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
                    <s.icon className="size-5" />
                  </span>
                  <h3 className="mt-4 text-base font-semibold">{s.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{s.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-border bg-card p-8 shadow-soft md:flex-row md:items-center md:p-12">
            <div>
              <h2 className="text-2xl font-semibold sm:text-3xl">Pick a building and start</h2>
              <p className="mt-2 max-w-xl text-muted-foreground">
                A fully mapped sample college campus, shopping mall and hospital are ready to
                explore.
              </p>
            </div>
            <Button asChild size="lg">
              <Link to="/buildings">Select a building</Link>
            </Button>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
