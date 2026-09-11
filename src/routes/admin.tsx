import { createFileRoute } from "@tanstack/react-router";
import {
  Building2,
  DoorOpen,
  Layers3,
  Lock,
  RotateCcw,
  Route as RouteIcon,
  Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CATEGORY_LIST, CATEGORY_META } from "@/data/categories";
import {
  deleteBuilding,
  deleteEdge,
  deleteFloor,
  deletePlace,
  resetDataset,
  saveBuilding,
  saveEdge,
  saveFloor,
  savePlace,
  useDataset,
} from "@/data/store";
import type { BuildingType, PlaceCategory } from "@/data/types";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin Dashboard — IndoorNav" },
      {
        name: "description",
        content:
          "Manage buildings, floors, rooms, navigation nodes and paths, and review indoor navigation usage statistics.",
      },
      { property: "og:title", content: "Admin Dashboard — IndoorNav" },
      {
        property: "og:description",
        content: "Add, edit and delete indoor locations and navigation paths.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPage,
});

const BUILDING_TYPES: BuildingType[] = [
  "College",
  "School",
  "Shopping Mall",
  "Hospital",
  "Airport",
  "Office",
  "Exhibition Center",
];

function AdminPage() {
  const [authed, setAuthed] = useState(false);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1 bg-surface">
        {authed ? <Dashboard /> : <LoginCard onSuccess={() => setAuthed(true)} />}
      </main>
      <SiteFooter />
    </div>
  );
}

function LoginCard({ onSuccess }: { onSuccess: () => void }) {
  const [email, setEmail] = useState("admin@indoornav.app");
  const [password, setPassword] = useState("");

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-20">
      <div className="surface-card p-8">
        <span className="flex size-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
          <Lock className="size-5" />
        </span>
        <h1 className="mt-4 text-2xl font-semibold">Admin sign in</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Demo access — use password <span className="font-medium">admin123</span>.
        </p>
        <form
          className="mt-6 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (password === "admin123") onSuccess();
            else toast.error("Incorrect password", { description: "Try admin123 for the demo." });
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input id="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="admin123"
            />
          </div>
          <Button type="submit" className="w-full">
            Sign in
          </Button>
        </form>
      </div>
    </div>
  );
}

function Dashboard() {
  const dataset = useDataset();
  const [buildingId, setBuildingId] = useState(dataset.buildings[0]?.id ?? "");
  const activeBuildingId = dataset.buildings.some((b) => b.id === buildingId)
    ? buildingId
    : (dataset.buildings[0]?.id ?? "");

  const floors = dataset.floors
    .filter((f) => f.buildingId === activeBuildingId)
    .sort((a, b) => a.level - b.level);
  const places = dataset.places.filter((p) => p.buildingId === activeBuildingId);
  const nodes = dataset.nodes.filter((n) => n.buildingId === activeBuildingId);
  const nodeIds = new Set(nodes.map((n) => n.id));
  const edges = dataset.edges.filter((e) => nodeIds.has(e.from) || nodeIds.has(e.to));

  const stats = useMemo(
    () => [
      { label: "Buildings", value: dataset.buildings.length, icon: Building2 },
      { label: "Floors", value: dataset.floors.length, icon: Layers3 },
      { label: "Mapped places", value: dataset.places.length, icon: DoorOpen },
      { label: "Navigation paths", value: dataset.edges.length, icon: RouteIcon },
    ],
    [dataset],
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Admin dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage buildings, floors, places and the navigation graph.
          </p>
        </div>
        <Button variant="outline" onClick={() => resetDataset()}>
          <RotateCcw className="size-4" /> Reset sample data
        </Button>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="surface-card p-5">
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
              <s.icon className="size-5" />
            </span>
            <p className="mt-3 font-display text-2xl font-semibold">{s.value}</p>
            <p className="text-sm text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 surface-card p-5">
        <Label className="text-xs text-muted-foreground">Working building</Label>
        <select
          value={activeBuildingId}
          onChange={(e) => setBuildingId(e.target.value)}
          className="mt-2 h-11 w-full max-w-lg rounded-xl border border-input bg-card px-3 text-sm"
        >
          {dataset.buildings.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
      </div>

      <Tabs defaultValue="buildings" className="mt-8">
        <TabsList className="flex flex-wrap">
          <TabsTrigger value="buildings">Buildings</TabsTrigger>
          <TabsTrigger value="floors">Floors</TabsTrigger>
          <TabsTrigger value="places">Rooms & places</TabsTrigger>
          <TabsTrigger value="paths">Nodes & paths</TabsTrigger>
        </TabsList>

        <TabsContent value="buildings" className="mt-5 space-y-4">
          <form
            className="surface-card grid gap-3 p-5 md:grid-cols-4"
            onSubmit={(e) => {
              e.preventDefault();
              const form = new FormData(e.currentTarget);
              saveBuilding({
                name: String(form.get("name") ?? "").trim(),
                type: String(form.get("type") ?? "College") as BuildingType,
                address: String(form.get("address") ?? "").trim(),
                description: String(form.get("description") ?? "").trim(),
              });
              e.currentTarget.reset();
              toast.success("Building added");
            }}
          >
            <Input name="name" placeholder="Building name" required />
            <select name="type" className="h-9 rounded-md border border-input bg-card px-3 text-sm">
              {BUILDING_TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
            <Input name="address" placeholder="Address" />
            <div className="flex gap-2">
              <Input name="description" placeholder="Short description" />
              <Button type="submit">Add</Button>
            </div>
          </form>

          <div className="surface-card divide-y divide-border">
            {dataset.buildings.map((b) => (
              <div key={b.id} className="flex items-center justify-between gap-4 px-5 py-4">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{b.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {b.type} · {b.address}
                  </p>
                </div>
                <Button variant="ghost" size="icon" onClick={() => deleteBuilding(b.id)}>
                  <Trash2 className="size-4 text-destructive" />
                </Button>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="floors" className="mt-5 space-y-4">
          <form
            className="surface-card grid gap-3 p-5 md:grid-cols-3"
            onSubmit={(e) => {
              e.preventDefault();
              const form = new FormData(e.currentTarget);
              saveFloor({
                buildingId: activeBuildingId,
                name: String(form.get("name") ?? "").trim(),
                level: Number(form.get("level") ?? 0),
                width: 1120,
                height: 640,
              });
              e.currentTarget.reset();
              toast.success("Floor added");
            }}
          >
            <Input name="name" placeholder="Floor name (e.g. Third Floor)" required />
            <Input name="level" type="number" placeholder="Level number" defaultValue={0} />
            <Button type="submit">Add floor</Button>
          </form>

          <div className="surface-card divide-y divide-border">
            {floors.map((f) => (
              <div key={f.id} className="flex items-center justify-between gap-4 px-5 py-4">
                <div>
                  <p className="text-sm font-medium">{f.name}</p>
                  <p className="text-xs text-muted-foreground">
                    Level {f.level} · {places.filter((p) => p.floorId === f.id).length} places
                  </p>
                </div>
                <Button variant="ghost" size="icon" onClick={() => deleteFloor(f.id)}>
                  <Trash2 className="size-4 text-destructive" />
                </Button>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="places" className="mt-5 space-y-4">
          <form
            className="surface-card grid gap-3 p-5 md:grid-cols-3 lg:grid-cols-6"
            onSubmit={(e) => {
              e.preventDefault();
              const form = new FormData(e.currentTarget);
              const floorId = String(form.get("floorId") ?? "");
              const nodeId = String(form.get("nodeId") ?? "");
              if (!floorId || !nodeId) {
                toast.error("Pick a floor and a navigation node");
                return;
              }
              savePlace({
                buildingId: activeBuildingId,
                floorId,
                nodeId,
                name: String(form.get("name") ?? "").trim(),
                code: String(form.get("code") ?? "").trim(),
                category: String(form.get("category") ?? "classroom") as PlaceCategory,
                x: Number(form.get("x") ?? 40),
                y: Number(form.get("y") ?? 70),
                width: 160,
                height: 200,
              });
              e.currentTarget.reset();
              toast.success("Place added");
            }}
          >
            <Input name="name" placeholder="Place name" required />
            <Input name="code" placeholder="Room code" required />
            <select
              name="category"
              className="h-9 rounded-md border border-input bg-card px-3 text-sm"
            >
              {CATEGORY_LIST.map((c) => (
                <option key={c} value={c}>
                  {CATEGORY_META[c].label}
                </option>
              ))}
            </select>
            <select
              name="floorId"
              className="h-9 rounded-md border border-input bg-card px-3 text-sm"
            >
              {floors.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
            <select
              name="nodeId"
              className="h-9 rounded-md border border-input bg-card px-3 text-sm"
            >
              {nodes.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.id}
                </option>
              ))}
            </select>
            <div className="flex gap-2">
              <Input name="x" type="number" placeholder="X" defaultValue={40} />
              <Input name="y" type="number" placeholder="Y" defaultValue={70} />
              <Button type="submit">Add</Button>
            </div>
          </form>

          <div className="surface-card max-h-[520px] divide-y divide-border overflow-auto">
            {places.map((p) => {
              const meta = CATEGORY_META[p.category];
              return (
                <div key={p.id} className="flex items-center justify-between gap-4 px-5 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {p.name} <span className="text-muted-foreground">({p.code})</span>
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {meta.label} · {floors.find((f) => f.id === p.floorId)?.name} · node{" "}
                      {p.nodeId}
                    </p>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => deletePlace(p.id)}>
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                </div>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="paths" className="mt-5 space-y-4">
          <form
            className="surface-card grid gap-3 p-5 md:grid-cols-4"
            onSubmit={(e) => {
              e.preventDefault();
              const form = new FormData(e.currentTarget);
              saveEdge(
                String(form.get("from") ?? ""),
                String(form.get("to") ?? ""),
                form.get("vertical") ? 22 : undefined,
              );
              toast.success("Path saved");
            }}
          >
            <select name="from" className="h-9 rounded-md border border-input bg-card px-3 text-sm">
              {nodes.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.id}
                </option>
              ))}
            </select>
            <select name="to" className="h-9 rounded-md border border-input bg-card px-3 text-sm">
              {nodes.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.id}
                </option>
              ))}
            </select>
            <label className="flex items-center gap-2 text-sm text-muted-foreground">
              <input type="checkbox" name="vertical" className="size-4" /> Stairs / elevator link
            </label>
            <Button type="submit">Connect nodes</Button>
          </form>

          <div className="surface-card max-h-[420px] divide-y divide-border overflow-auto">
            {edges.map((e) => (
              <div key={e.id} className="flex items-center justify-between gap-4 px-5 py-3">
                <p className="truncate text-sm">
                  {e.from} <span className="text-muted-foreground">→</span> {e.to}
                  {e.verticalCostMeters ? (
                    <span className="ml-2 rounded-full bg-primary-soft px-2 py-0.5 text-xs text-primary">
                      vertical
                    </span>
                  ) : null}
                </p>
                <Button variant="ghost" size="icon" onClick={() => deleteEdge(e.id)}>
                  <Trash2 className="size-4 text-destructive" />
                </Button>
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
