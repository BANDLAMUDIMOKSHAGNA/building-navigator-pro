import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Building2, Layers3, MapPin } from "lucide-react";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Button } from "@/components/ui/button";
import { useDataset } from "@/data/store";

export const Route = createFileRoute("/buildings")({
  head: () => ({
    meta: [
      { title: "Select a Building — IndoorNav" },
      {
        name: "description",
        content:
          "Browse mapped buildings on IndoorNav: college campuses, shopping malls and hospitals with full indoor floor plans.",
      },
      { property: "og:title", content: "Select a Building — IndoorNav" },
      {
        property: "og:description",
        content: "Choose a campus, mall or hospital and open its interactive indoor map.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Buildings,
});

function Buildings() {
  const dataset = useDataset();

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="hero-surface border-b border-border">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16">
            <h1 className="text-3xl font-semibold sm:text-4xl">Select a building</h1>
            <p className="mt-3 max-w-2xl text-muted-foreground">
              Open any mapped building to browse its floors, search rooms and get indoor
              directions.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {dataset.buildings.map((building) => {
              const floors = dataset.floors.filter((f) => f.buildingId === building.id);
              const places = dataset.places.filter((p) => p.buildingId === building.id);
              return (
                <article
                  key={building.id}
                  className="surface-card flex flex-col p-6 transition-shadow hover:shadow-lift"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex size-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
                      <Building2 className="size-5" />
                    </span>
                    <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                      {building.type}
                    </span>
                  </div>
                  <h2 className="mt-4 text-lg font-semibold">{building.name}</h2>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <MapPin className="size-3.5" /> {building.address}
                  </p>
                  <p className="mt-3 flex-1 text-sm text-muted-foreground">
                    {building.description}
                  </p>
                  <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <Layers3 className="size-3.5" /> {floors.length} floors
                    </span>
                    <span>{places.length} mapped places</span>
                  </div>
                  <Button asChild className="mt-5 w-full">
                    <Link to="/navigate/$buildingId" params={{ buildingId: building.id }}>
                      Open building <ArrowRight className="size-4" />
                    </Link>
                  </Button>
                </article>
              );
            })}
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
